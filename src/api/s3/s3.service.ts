import { Injectable } from "@nestjs/common";
import * as AWS from "aws-sdk"; // Use the correct import syntax
import config from "src/common/config";
// import config from "../config";
@Injectable()
export class S3Service {
  private s3: AWS.S3;

  constructor() {
    // Initialize the S3 client after loading environment variables
    AWS.config.update({
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION,
    });

    this.s3 = new AWS.S3(); // Initialize S3
  }

  async uploadPDF(buffer: Buffer, filename: string): Promise<string> {
    const uploadParams = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: `roll_numbers/${filename}`,
      Body: buffer,
    };

    try {
      const data = await this.s3.upload(uploadParams).promise();
      console.log("data=====", data);
      const customUrl = data.Location.replace(
        "https://stage-edublockpro-user.s3.ap-south-1.amazonaws.com",
        config.S3_BUCKET_CDN_LINK
      ).replace(
        "https://stage-edublockpro-user.s3.amazonaws.com",
        config.S3_BUCKET_CDN_LINK
      );

      return customUrl; // Return the URL of the uploaded PDF
    } catch (error) {
      throw new Error(`Error uploading PDF to S3: ${error.message}`);
    }
  }
  async uploadOMRSheet(
    buffer: Buffer,
    filename: string,
    examId: string,
    contentType: string = "application/pdf"
  ): Promise<string> {
    // Create folder structure: {examId}/OMR/{filename}
    const key = `${examId}/OMR/${filename}`;

    const uploadParams = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    };

    try {
      const data = await this.s3.upload(uploadParams).promise();
      const customUrl = data.Location.replace(
        "https://stage-edublockpro-user.s3.ap-south-1.amazonaws.com",
        config.S3_BUCKET_CDN_LINK
      ).replace(
        "https://stage-edublockpro-user.s3.amazonaws.com",
        config.S3_BUCKET_CDN_LINK
      );

      console.log(`OMR sheet uploaded successfully to: ${key}`);
      return customUrl;
    } catch (error) {
      throw new Error(`Error uploading OMR sheet to S3: ${error.message}`);
    }
  }

  async uploadOMRSheetWithCustomPath(
    buffer: Buffer,
    s3Key: string,
    contentType: string = "application/pdf"
  ): Promise<string> {
    const uploadParams = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: s3Key,
      Body: buffer,
      ContentType: contentType,
    };

    try {
      const data = await this.s3.upload(uploadParams).promise();
      const customUrl = data.Location.replace(
        "https://stage-edublockpro-user.s3.ap-south-1.amazonaws.com",
        config.S3_BUCKET_CDN_LINK
      ).replace(
        "https://stage-edublockpro-user.s3.amazonaws.com",
        config.S3_BUCKET_CDN_LINK
      );

      console.log(`OMR sheet uploaded successfully to: ${s3Key}`);
      return customUrl;
    } catch (error) {
      throw new Error(`Error uploading OMR sheet to S3: ${error.message}`);
    }
  }
}
