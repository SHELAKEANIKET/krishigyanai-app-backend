import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import s3 from "../config/s3.js";

export const deleteFromS3 = async (fileOrKey) => {
  if (!fileOrKey) return;

  const key = typeof fileOrKey === "string" ? fileOrKey : fileOrKey.key;
  const bucket =
    (typeof fileOrKey === "string" ? null : fileOrKey.bucket) ||
    process.env.AWS_S3_BUCKET?.trim();

  if (!key || !bucket) return;

  const command = new DeleteObjectCommand({
    Bucket: bucket,
    Key: key,
  });

  await s3.send(command);
};
