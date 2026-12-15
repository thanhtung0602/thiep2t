import crypto from 'node:crypto';

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  folder: string;
}

export function getCloudinaryConfig(): CloudinaryConfig | null {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();
  const folder = (process.env.CLOUDINARY_FOLDER || 'thiep2t').trim().replace(/^\/+|\/+$/g, '') || 'thiep2t';

  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }

  return {
    cloudName,
    apiKey,
    apiSecret,
    folder,
  };
}

export function isCloudinaryConfigured(): boolean {
  return getCloudinaryConfig() !== null;
}

export function buildCloudinarySignedParams(params: {
  config: CloudinaryConfig;
  publicId: string;
  timestamp?: number;
}): {
  timestamp: string;
  folder: string;
  publicId: string;
  signature: string;
} {
  const timestamp = String(params.timestamp ?? Math.floor(Date.now() / 1000));
  const folder = params.config.folder;
  const publicId = params.publicId;

  // Cloudinary signature: parameters sorted alphabetically, joined with '&', followed by apiSecret
  const toSign = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${params.config.apiSecret}`;
  const signature = crypto.createHash('sha1').update(toSign).digest('hex');

  return {
    timestamp,
    folder,
    publicId,
    signature,
  };
}

export async function uploadBufferToCloudinary(params: {
  publicId: string;
  fileName: string;
  body: Buffer;
  contentType: string;
}): Promise<string> {
  const config = getCloudinaryConfig();
  if (!config) {
    throw new Error('Cloudinary chưa được cấu hình đầy đủ.');
  }

  // Cloudinary handles audio uploads under resource_type = "video"
  const resourceType = params.contentType.startsWith('audio/') ? 'video' : 'image';
  const signed = buildCloudinarySignedParams({
    config,
    publicId: params.publicId,
  });

  const form = new FormData();
  form.append(
    'file',
    new Blob([new Uint8Array(params.body)], { type: params.contentType }),
    params.fileName
  );
  form.append('api_key', config.apiKey);
  form.append('timestamp', signed.timestamp);
  form.append('folder', signed.folder);
  form.append('public_id', signed.publicId);
  form.append('signature', signed.signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/${resourceType}/upload`;
  const resp = await fetch(endpoint, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(20000),
  });

  const payload = (await resp.json().catch(() => ({}))) as {
    secure_url?: string;
    error?: { message?: string };
  };

  if (!resp.ok || !payload.secure_url) {
    const detail = payload.error?.message || `HTTP ${resp.status}`;
    throw new Error(`Tải tệp lên Cloudinary thất bại: ${detail}`);
  }

  return payload.secure_url;
}
