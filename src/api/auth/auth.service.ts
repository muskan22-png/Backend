import { forwardRef, Inject, Injectable } from "@nestjs/common";
import { ExamBoardService } from "../exam-board/exam-board.service";
import { returnError, returnSuccess } from "src/common/util/response.handler";

import {
  OTP_MODULE,
  OTP_MODULE_REV,
  OTP_MODULE_TYPES,
  StatusEnum,
  VERIFY_OTP_MSG,
} from "../../constants/enums";
import { MyService } from "../../common/redis/redis.service";

import {
  formatPhoneNumber,
  generateOtp,
  generatePasswordForPdf,
  encryptRSA,
} from "../../common/util/utility";
import {
  ACCOUNT_DELETED,
  ACCOUNT_INACTIVE,
  AUTH,
  COMMON,
  LOGIN_FAILED,
  LOGIN_SUCCESS,
  LOGOUT_MSG,
  OTP,
  PDF,
  RECORD_NOT_FOUND,
  SOMETHING_WENT_WRONG,
  USER_NOT_FOUND,
  USER_PROFILE,
  USER_PROFILE_UPDATE,
} from "../../constants/message.constant";
import { Profiles } from "../../common/entities/profiles.entity";
import { CreateResponse } from "../../common/global/interface";
import { MAX_OTP_CACHE_TIME, MAX_OTP_CACHE_TIME_30_SEC } from "../../constants";
import { Op } from "sequelize";
import { Otp } from "../../common/entities/otp.entity";
import { OtpModule } from "../../common/entities/otp-module.entity";
import * as twilio from "twilio";
import { PDFDocument } from "pdf-lib";
import * as path from "path";
import * as fs from "fs";
import { exec } from "child_process"; // Import exec from child_process
import { promisify } from "util"; // Import promisify from util
import { RabbitMqService } from "../../common/rabbitMq/rabbit-mq.service";
import { OtpDto, ResendOtpDto } from "./dto/create-auth.dto";
import { JwtService } from "@nestjs/jwt";
import { ExamTopics } from "src/common/entities/exam-topic.entity";
import * as bcrypt from "bcrypt";
import { id } from "ethers";
import { UserWalletAddress } from "src/common/entities/user-wallet-address.entity";

const execPromise = promisify(exec);
@Injectable()
export class AuthService {
  constructor(
    private readonly cacheManager: MyService,
    @Inject(forwardRef(() => ExamBoardService))
    private readonly examBoardService: ExamBoardService,
    @Inject("EXAM_TOPICS") readonly examBoardRepo: typeof ExamTopics,
    @Inject("OTP") private otpRepo: typeof Otp,
    @Inject("OTP_MODULE") private otpModuleRepo: typeof OtpModule,
    private readonly rabbitMQService: RabbitMqService,
    private readonly jwtService: JwtService,
    @Inject("PROFILES") private readonly profileRepo: typeof Profiles,
    @Inject("USER_WALLET_ADDRESS")
    private readonly userWalletAddress: typeof UserWalletAddress
  ) {}

  async verifyOtp(data: OtpDto): Promise<CreateResponse> {
    try {
      const { otp, email, type } = data;
      const otpKey = `${email}-${OTP_MODULE[type]}-otp`;
      const otpCountKey = `${email}-${OTP_MODULE[type]}-otp-count`;

      // Find user by email
      const user = await this.findUserByEmail(email);
      const redisToken = `${user?.data?.id}-${user?.data?.role}-token`;

      if (!user) throw returnError(true, OTP.INVALID_OTP);

      let prevOtpCount = await this.cacheManager.get(otpCountKey);
      let prevOtp = await this.cacheManager.get(otpKey);
      const getOtpModuleId = await this.getOtpModuleById(type);

      if (!prevOtpCount || !prevOtp) {
        const getOtpDetailsFromDb = await this.getOtpDetails({
          profileId: user?.data?.id,
          otpModuleId: getOtpModuleId?.id,
        });
        prevOtpCount = getOtpDetailsFromDb?.data?.otpRetryCount;
        prevOtp = getOtpDetailsFromDb?.data?.otp;
      }
      if (prevOtp && prevOtp === otp && prevOtpCount >= 0) {
        const updateData: any = {};
        if (type === OTP_MODULE_TYPES.SIGNIN) {
          const token = await this.generateToken({
            id: user.data.id,
            role: user.data.role,
          });
          await this.cacheManager.set(redisToken, token, 43200);
          if (user.data.status === StatusEnum.PENDING)
            updateData.status = StatusEnum.ACTIVE;
          updateData.token = token;
        }

        await this.updateUserByEmail(email, updateData);

        const getOtpModuleId = await this.getOtpModuleById(type);
        this.otpRepo.destroy({
          where: {
            profileId: user?.data?.id,
            otpModuleId: getOtpModuleId?.id,
          },
        });

        this.cacheManager.delete(otpCountKey);
        this.cacheManager.delete(otpKey);

        return returnSuccess(false, VERIFY_OTP_MSG[type], {
          getOtpCount: +prevOtpCount,
          token: updateData.token,
        });
      } else {
        throw returnError(true, OTP.INVALID_OTP);
      }
    } catch (error) {
      console.log("AuthService ~ verifyOtp ~ error:", error);
      return returnError(true, error.message);
    }
  }

  /**get id of otp modules by type */
  async getOtpModuleById(type): Promise<any> {
    try {
      const response = await this.otpModuleRepo.findOne({
        attributes: ["id", "maxRetryLimit"],
        where: { otpModule: type, isActive: true },
        raw: true,
      });
      if (!response) throw returnError(true, RECORD_NOT_FOUND);
      return response;
    } catch (error: any) {
      return returnError(true, error.message, error.status);
    }
  }

  // Get OTP details from database by user ID and module type
  async getOtpDetails(data: {
    profileId: string;
    otpModuleId: string;
  }): Promise<any> {
    try {
      console.log("data===========", data);
      const response = await this.otpRepo.findOne({
        where: {
          profileId: data.profileId,
          otpModuleId: data.otpModuleId,
        },
        raw: true,
        order: [["created_at", "DESC"]],
      });
      console.log("response==========", response);
      if (!response) throw returnError(true, RECORD_NOT_FOUND);
      return returnSuccess(false, OTP.OTP_MODULE_FOUND, response);
    } catch (error) {
      console.log("AuthService ~ getOtpDetails error:", error);
      return returnError(true, error.message, error.status);
    }
  }

  // Add OTP details in database for backup
  async createOtpDetails(data: any): Promise<any> {
    try {
      console.log("createOtpDetails response========", data);
      const response = await this.otpRepo.create(data);
      if (!response) throw returnError(true, OTP.OTP_INFO_NOT_CREATED);
      return response;
    } catch (err) {
      console.log("createOtpDetails err========", err);

      return returnError(true, err?.errors[0]?.message);
    }
  }

  // Send OTP for various scenarios like SignUp, SignIn, ForgotPassword, etc.
  public async sendOtp(user: Profiles, type: any = 0) {
    try {
      // Send OTP only if the user and type meet the criteria
      let sendOtpResponse: any;
      if (
        type === OTP_MODULE.SignIn &&
        (user.status === StatusEnum.PENDING ||
          user.status === StatusEnum.ACTIVE)
      ) {
        sendOtpResponse = await this.sendOtpAction({ ...user, type });
        if (sendOtpResponse?.error)
          throw returnError(true, sendOtpResponse?.message);
      }
      return returnSuccess(
        false,
        sendOtpResponse?.message,
        sendOtpResponse?.data
      );
    } catch (error) {
      return returnError(
        true,
        error?.message || OTP.OTP_FAILED,
        error?.status || 500
      );
    }
  }

  async sendOtpAction(data: {
    email: string;
    type: number;
    id: string;
    mobileNumber: string;
  }): Promise<any> {
    try {
      const { id, email, type, mobileNumber } = data;
      //need to remove later
      const otpValue = 123456;
      const otpKey = `${email}-${type}-otp`;
      const otpCountKey = `${email}-${type}-otp-count`;
      const retryOtpKey = `${email}-${type}-retry-otp`;
      const getOtpCount: any = await this.cacheManager.get(otpCountKey);

      let getOtpCountFromDb: any;
      let getOtpModuleId: any;
      let setOtpCount: any;
      let maxOtpCount: number;

      //NO REDIS KEY,CHECKING FROM DB
      if (!getOtpCount) {
        getOtpModuleId = await this.getOtpModuleById(OTP_MODULE_REV[type]);

        if (getOtpModuleId.error) throw returnError(true, SOMETHING_WENT_WRONG);

        maxOtpCount = getOtpModuleId?.maxRetryLimit;
        getOtpCountFromDb = await this.getOtpDetails({
          profileId: id,
          otpModuleId: getOtpModuleId?.id,
        });

        if (
          getOtpCountFromDb?.error ||
          +getOtpCountFromDb?.otpRetryCount < maxOtpCount
        ) {
          //OTP RETRY COUNT AVAILABLE
          // const otpValue: any = await generateOtp();

          await this.cacheManager.set(otpKey, otpValue, MAX_OTP_CACHE_TIME);

          setOtpCount = !getOtpCountFromDb?.error
            ? +getOtpCountFromDb?.otpRetryCount + 1
            : 1;
          await this.setOtpCountCache(
            email,
            +maxOtpCount - setOtpCount,
            MAX_OTP_CACHE_TIME,
            type
          );

          await this.createOtpDetails({
            profileId: id,
            otp: otpValue,
            otpModuleId: getOtpModuleId?.id,
            otpRetryCount: setOtpCount,
          });
          const getRetryKey = await this.cacheManager.get(retryOtpKey);
          if (getRetryKey) throw returnError(true, OTP.RETRY_AFTER_30_SECONDS);

          //SEND OTP ON MOBILE
          // const formattedMobileNumber = formatPhoneNumber(mobileNumber);

          // await this.sendOtpViaSms(formattedMobileNumber, otpValue);

          await this.cacheManager.set(
            retryOtpKey,
            otpValue,
            MAX_OTP_CACHE_TIME_30_SEC
          );
          // destroy otp from database and redis for all other modules, only otp for one module is active at a time
          this.otpRepo.destroy({
            where: {
              profileId: id,
              otpModuleId: {
                [Op.ne]: getOtpModuleId?.id,
              },
            },
          });

          for (const i in OTP_MODULE_REV) {
            if (Number(i) !== type)
              this.cacheManager.delete(`${email}-${i}-otp`);
          }
          return returnSuccess(false, OTP.OTP_SENT, {
            remainingAttempts: setOtpCount,
          });
        } else {
          throw returnError(
            true,
            getOtpCountFromDb?.error
              ? SOMETHING_WENT_WRONG
              : OTP.OTP_LIMIT_REACHED
          );
        }
      }
      //OTP COUNT AVAILABLE IN REDIS
      else {
        if (+getOtpCount > 0) {
          const getRetryKey = await this.cacheManager.get(retryOtpKey);
          if (getRetryKey) throw returnError(true, OTP.RETRY_AFTER_30_SECONDS);

          // const otpValue: any = await generateOtp();

          await this.cacheManager.set(otpKey, otpValue, MAX_OTP_CACHE_TIME);

          getOtpModuleId = await this.getOtpModuleById(OTP_MODULE_REV[type]);
          await this.createOtpDetails({
            profileId: id,
            otp: otpValue,
            otpModuleId: getOtpModuleId?.id,
            otpRetryCount: +getOtpModuleId?.maxRetryLimit - +getOtpCount + 1,
          });
          setOtpCount = +getOtpCount - 1;
          await this.setOtpCountCache(
            email,
            setOtpCount,
            MAX_OTP_CACHE_TIME,
            type
          );
          //SEND OTP ON MOBILE
          // const formattedMobileNumber = formatPhoneNumber(mobileNumber);

          // await this.sendOtpViaSms(formattedMobileNumber, otpValue);

          await this.cacheManager.set(
            retryOtpKey,
            otpValue,
            MAX_OTP_CACHE_TIME_30_SEC
          );
          // destroy otp from database and redis for all other modules, only otp for one module is active at a time
          this.otpRepo.destroy({
            where: {
              profileId: id,
              otpModuleId: {
                [Op.ne]: getOtpModuleId?.id,
              },
            },
          });

          for (const i in OTP_MODULE_REV) {
            if (Number(i) !== type)
              this.cacheManager.delete(`${email}-${i}-otp`);
          }

          return returnSuccess(false, OTP.OTP_SENT, {
            remainingAttempts: setOtpCount,
          });
        } else {
          throw returnError(true, OTP.OTP_LIMIT_REACHED);
        }
      }
    } catch (error) {
      console.log(error, "error in sendOtpAction");
      return returnError(true, error?.message, error?.status);
    }
  }

  /**setOtpCount redis key for different otp module */
  public setOtpCountCache = async (
    email: any,
    data: any,
    ttl: any,
    type: any
  ) => {
    try {
      await this.cacheManager.set(`${email}-${type}-otp-count`, data, ttl);
      for (const i in OTP_MODULE_REV) {
        if (i !== `${type}`) {
          await this.cacheManager.delete(`${email}-${i}-otp-count`);
          await this.cacheManager.delete(`${email}-${i}-otp`);
        }
      }
    } catch (error) {
      console.log("setOtpCountCache:::", error);
      return returnError(true, error.message, error.status);
    }
  };

  async sendOtpViaSms(mobileNumber: string, otp: any): Promise<CreateResponse> {
    try {
      const client = twilio(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN
      );
      await client.messages.create({
        body: `Your OTP for login is: ${otp}`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: mobileNumber,
      });
    } catch (error) {
      console.log("Error sending OTP via SMS:", error);
      return returnError(true, OTP.OTP_FAILED);
    }
  }

  // Generate PDF and send email
  async generatePdfAndSendEmail(
    userProfile: Profiles,
    privateKey: string,
    dob: string,
    aadharCard: string
  ): Promise<CreateResponse> {
    const { name, createdAt, email } = userProfile;

    try {
      // Step 1: Generate PDF file name
      const formattedDate = new Date(createdAt).toISOString().split("T")[0]; // Format: YYYY-MM-DD
      const pdfFileName = `${name}_details_${formattedDate}.pdf`;

      // Step 2: Generate the password for PDF encryption using DOB and Aadhar last 4 digits
      const password = generatePasswordForPdf(dob, aadharCard);

      // Step 3: Create the PDF with the private key
      const pdfFilePath = await this.createPdf(name, pdfFileName, privateKey);

      if (!pdfFilePath) return returnError(true, PDF.FAILED_TO_CREATE_PDF);

      // Step 4: Add password protection to the generated PDF
      const protectedPdfResponse = await this.addPasswordProtection(
        pdfFilePath,
        password
      );

      if (
        protectedPdfResponse?.data &&
        typeof protectedPdfResponse.data === "object" &&
        "outputFilePath" in protectedPdfResponse.data
      ) {
        const pdfPath = (
          protectedPdfResponse.data as { outputFilePath: string }
        ).outputFilePath;

        // Step 5: Send the protected PDF as an email attachment
        await this.sendEmailWithAttachment(pdfPath, email);

        // Return success response
        return returnSuccess(false, PDF.GENERATED_SUCCESSFULLY, {
          email,
          pdfPath,
        });
      } else {
        return returnError(true, PDF.FAILED_TO_CREATE_PDF);
      }
    } catch (error) {
      return returnError(
        true,
        `An error occurred while processing: ${error.message}`
      );
    }
  }

  // Create the PDF with the private key
  private async createPdf(
    examBoardName: string,
    pdfFileName: string,
    privateKey: string
  ): Promise<string> {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([600, 400]);
    const text = `Your secret key is: ${privateKey}\nExam Board: ${examBoardName}`;
    const font = await pdfDoc.embedFont("Helvetica");
    page.drawText(text, { x: 50, y: 350, font, size: 10 });

    const pdfBytes = await pdfDoc.save();

    const outputDir = path.join(__dirname, "output");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir);
    }

    const filePath = path.join(outputDir, pdfFileName);
    fs.writeFileSync(filePath, pdfBytes);

    return filePath;
  }

  // Add password protection to the generated PDF using qpdf
  // private async addPasswordProtection(
  //   pdfFilePath: string,
  //   password: string
  // ): Promise<CreateResponse> {
  //   const outputFilePath = pdfFilePath.replace(".pdf", "_protected.pdf"); // Generate the output file path
  //   // Ensure paths with spaces are properly quoted
  //   const quotedPdfFilePath = `"${pdfFilePath}"`;
  //   const quotedOutputFilePath = `"${outputFilePath}"`;

  //   try {
  //     // Command to add password protection with 256-bit encryption
  //     const command = `qpdf --encrypt "${password}" "${password}" 256 -- ${quotedPdfFilePath} ${quotedOutputFilePath}`;
  //     await execPromise(command);

  //     // Return the path of the protected PDF
  //     return returnSuccess(false, PDF.PASSWORD_PROTECTED, { outputFilePath });
  //   } catch (error) {
  //     console.error("Error while adding password protection:", error);
  //     return returnError(
  //       true,
  //       `Failed to add password protection to the PDF: ${error.message}`
  //     );
  //   }
  // }
  // private async addPasswordProtection(
  //   pdfFilePath: string,
  //   password: string
  // ): Promise<CreateResponse> {
  //   try {
  //     // Read the existing PDF file
  //     const existingPdfBytes = fs.readFileSync(pdfFilePath);
  //     const pdfDoc = await PDFDocument.load(existingPdfBytes);

  //     // Encrypt the PDF with the given password
  //     pdfDoc.encrypt({
  //       ownerPassword: password,
  //       userPassword: password,
  //       permissions: {
  //         printing: 'highResolution', // Allows high-res printing
  //         modifying: false, // Prevents modifying the PDF
  //         copying: false, // Prevents copying text
  //         annotating: false, // Prevents annotations
  //         fillingForms: false, // Prevents form filling
  //         contentAccessibility: false, // Prevents accessibility tools
  //         documentAssembly: false, // Prevents assembling pages
  //       },
  //     });

  //     // Generate the output file path
  //     const outputFilePath = pdfFilePath.replace('.pdf', '_protected.pdf');

  //     // Write the encrypted PDF to a new file
  //     const pdfBytes = await pdfDoc.save();
  //     fs.writeFileSync(outputFilePath, pdfBytes);

  //     return returnSuccess(false, PDF.PASSWORD_PROTECTED, { outputFilePath });
  //   } catch (error) {
  //     console.error('Error while adding password protection:', error);
  //     return returnError(
  //       true,
  //       `Failed to add password protection to the PDF: ${error.message}`
  //     );
  //   }
  // }

  private async addPasswordProtection(
    pdfFilePath: string,
    password: string
  ): Promise<CreateResponse> {
    const outputFilePath = pdfFilePath.replace(".pdf", "_protected.pdf");

    try {
      // Command to add password protection with 256-bit encryption
      const command = `qpdf --encrypt "${password}" "${password}" 256 -- "${pdfFilePath}" "${outputFilePath}"`;

      await new Promise((resolve, reject) => {
        exec(command, (error, stdout, stderr) => {
          if (error) {
            console.error(`Error encrypting PDF: ${stderr}`);
            reject(error);
          } else {
            resolve(stdout);
          }
        });
      });

      return returnSuccess(false, PDF.PASSWORD_PROTECTED, { outputFilePath });
    } catch (error) {
      console.error("Error while adding password protection:", error);
      return returnError(
        true,
        `Failed to add password protection: ${error.message}`
      );
    }
  }

  // Send email with the protected PDF as an attachment
  private async sendEmailWithAttachment(
    pdfPath: string,
    recipientEmail: string
  ): Promise<CreateResponse> {
    const mailOptions = {
      filename: path.basename(pdfPath),
      path: pdfPath,
    };

    try {
      await this.rabbitMQService.sendEmail({
        attachments: [mailOptions],
        toUserEmail: recipientEmail,
        type: "EXAM_BOARD_PRIVATE_KEY", // Adjust email type if needed
      });
    } catch (error) {
      console.error("Error sending email:", error);
      return returnError(true, `Failed to send email: ${error.message}`);
    }
  }

  public async generateToken(payload: any) {
    const token = await this.jwtService.signAsync(payload);
    return token;
  }

  /**update user by email */
  async updateUserByEmail(email: string, data: any): Promise<any> {
    try {
      const updatedUser = await this.profileRepo.update(
        { ...data },
        { where: { email } }
      );
      if (!updatedUser) {
        throw returnError(true, USER_NOT_FOUND);
      }
      return returnSuccess(false, USER_PROFILE_UPDATE, updatedUser);
    } catch (error: any) {
      console.log(error, "error in updateUserByEmail");
      return returnError(true, error.errors[0].message);
    }
  }

  /**find user by email */
  async findUserByEmail(email: string): Promise<any> {
    try {
      // Query the database for the user
      const response = await this.profileRepo.findOne({
        attributes: ["id", "email", "status", "role", "mobileNumber"],
        where: {
          email,
        },
        raw: true,
      });
      // Handle case where no user is found
      if (!response) throw returnError(true, USER_NOT_FOUND);
      // Return the user details
      return returnSuccess(false, USER_PROFILE, response);
    } catch (error: any) {
      // Handle and return errors
      return returnError(true, error.message, error.status);
    }
  }

  private async validatePrivateKey(privateKey: string, email: string) {
    try {
      const result = await this.profileRepo.findOne({
        where: { email, privateKey },
        raw: true,
      });
      console.log("result==========", result);
      // const comparePass = await this.comparePassword(
      //   privateKey,
      //   result.privateKey
      // );
      //ss if (!comparePass) throw returnError(true, "Invalid Private Key");
      return returnSuccess(false, "Matched", result);
    } catch (error: any) {
      console.log(error, "error in validatePrivateKey");
      return returnError(true, error.message);
    }
  }

  async validateUser(email: string, privateKey: string): Promise<any> {
    try {
      // Validate private key and email
      const userProfile = await this.validatePrivateKey(privateKey, email);
      console.log("userProfile==========", userProfile);
      if (!userProfile) {
        throw returnError(true, LOGIN_FAILED);
      }
      // Check the status of the exam board
      switch (userProfile.data?.status) {
        case StatusEnum.DELETED:
          throw returnError(true, ACCOUNT_DELETED);
        case StatusEnum.INACTIVE:
          throw returnError(true, ACCOUNT_INACTIVE);
        case StatusEnum.ACTIVE:
          return returnSuccess(false, LOGIN_SUCCESS, userProfile);
        case StatusEnum.PENDING:
          return returnSuccess(false, LOGIN_SUCCESS, userProfile);
        default:
          throw returnError(true, SOMETHING_WENT_WRONG);
      }
    } catch (error: any) {
      // Handle errors and return a formatted response
      return returnError(true, error?.message, error?.status);
    }
  }

  public async resendOtp(data: ResendOtpDto, type: string) {
    try {
      const { email, oldEmail } = data;
      let res: any;
      if (type === OTP_MODULE_TYPES.VERIFYNEWEMAIL) {
        if (!oldEmail) throw returnError(true, AUTH.OLD_EMAIL_REQUIRED);
        if (oldEmail === email) throw returnError(true, AUTH.SAME_AS_OLD_EMAIL);
        res = await this.findUserByEmail(oldEmail);
      } else res = await this.findUserByEmail(email);

      if (res.error) throw returnError(true, COMMON.WRONG_RESULT);
      const otpData = await this.sendOtp(res?.data, OTP_MODULE.SignIn);
      if (otpData?.error) throw returnError(true, otpData?.message);
      return returnSuccess(false, otpData?.message, {});
    } catch (error) {
      return returnError(true, error?.message, error?.status);
    }
  }

  public logout = async (data: any): Promise<any> => {
    try {
      const { id } = data;
      const userInfo: any = await this.examBoardService.findOneById(id);
      console.log("🚀 ~ AuthService ~ userInfo:", userInfo);
      if (userInfo) {
        await this.cacheClear(id, true);
        //delete all cache of user
        for (const i in OTP_MODULE_REV) {
          this.cacheManager.delete(`${userInfo?.data?.email}-${i}-otp-count`);
          this.cacheManager.delete(`${userInfo?.data?.email}-${i}-otp`);
        }

        this.cacheManager.delete(`${id}-${userInfo?.data?.role}-token`);
        this.cacheManager.delete(`${id}_fp_token`);
        return returnSuccess(false, LOGOUT_MSG, {});
      } else {
        return returnError(true, USER_NOT_FOUND);
      }
    } catch (error: any) {
      return returnError(true, error?.message);
    }
  };

  public cacheClear = async (id: any, isDeleteToken: any): Promise<any> => {
    try {
      if (isDeleteToken) {
        await this.profileRepo.update({ token: null }, { where: { id } });
        this.cacheManager.delete(`profile_${id}`);
        return true;
      } else {
        this.cacheManager.delete(`profile_${id}`);
        return true;
      }
    } catch (error: any) {
      console.log("error?.message->cacheClear:", error?.message);
      return false;
    }
  };

  public async hashPassword(password) {
    const hash = await bcrypt.hash(password, 10);
    return hash;
  }
  public async comparePassword(enteredPassword, dbPassword) {
    console.log("enteredPassword==========", enteredPassword);
    console.log("dbPassword==========", dbPassword);
    try {
      const match = await bcrypt.compare(enteredPassword, dbPassword);
      console.log("match==========", match);
      return true;
    } catch (error) {
      return returnError(true, error.message, error.status);
    }
  }
  async getSecret(userId: string) {
    try {
      const walletData = await this.userWalletAddress.findOne({
        where: { userId: userId },
      });
      if (!walletData) {
        return returnError(true, "Wallet not found for this user.");
      }

      // Encrypt the secrets using RSA
      const encryptedSecret = encryptRSA(walletData.secret);
      const encryptedSecret1 = encryptRSA(walletData.secret1);

      return returnSuccess(false, "Wallet secret fetched successfully.", {
        secret: encryptedSecret,
        secret1: encryptedSecret1,
      });
    } catch (error: any) {
      console.error("Error in getSecret:", error);
      return returnError(
        true,
        error?.message || "Failed to fetch wallet secrets",
        error?.status
      );
    }
  }

  async getUserSecret2(userId: string): Promise<CreateResponse> {
    try {
      if (!userId) {
        return returnError(true, USER_NOT_FOUND);
      }

      // Fetch user's wallet address to get secret2
      const userWallet = await this.userWalletAddress.findOne({
        where: { userId: userId },
        attributes: ["secret2", "userId"],
        raw: true,
      });

      if (!userWallet || !userWallet.secret2) {
        return returnError(true, "Wallet not found or secret2 not available");
      }

      return returnSuccess(false, "Secret2 retrieved successfully", {
        secret2: userWallet.secret2,
        userId: userWallet.userId,
      });
    } catch (error: any) {
      console.error("❌ Error fetching user secret2:", error);
      return returnError(true, "Failed to retrieve secret2", error);
    }
  }
}
