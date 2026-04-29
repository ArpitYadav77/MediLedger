import QRCode from 'qrcode';
import cloudinary from '../config/cloudinary';

export const generateAndUploadQR = async (data: string): Promise<string> => {
  // Generate QR code as data URI
  const qrDataUri = await QRCode.toDataURL(data);

  try {
    // Attempt Cloudinary upload — requires valid credentials in .env
    const result = await cloudinary.uploader.upload(qrDataUri, {
      folder: 'mediledger/qrcodes',
      resource_type: 'image',
    });
    return result.secure_url;
  } catch {
    // Cloudinary not configured — return raw data URI as fallback
    // QR scanning still works with the data URI stored in MongoDB
    console.warn('Cloudinary upload skipped (credentials not set). Storing QR as data URI.');
    return qrDataUri;
  }
};

