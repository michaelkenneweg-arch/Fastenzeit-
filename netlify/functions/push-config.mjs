export default async () => Response.json({enabled: Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY), publicKey: process.env.VAPID_PUBLIC_KEY || null}, {headers:{'Cache-Control':'no-store'}});
export const config={path:'/api/push-config'};
