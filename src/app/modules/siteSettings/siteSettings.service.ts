import { SiteSettingsModel } from './siteSettings.model';
import { ISiteSettings } from './siteSettings.interface';

const DEFAULTS: ISiteSettings = {
  mobile:  '+1 (416) 951-9929',
  office:  '+1 (647) 946-2959',
  email:   'info@dvrealty.ca',
  address: '885 Progress Ave #109, Scarborough, ON M1H 3G3',
  notificationEmail: 'sk.leon667@gmail.com',
  facebook:  '',
  twitter:   '',
  instagram: '',
  youtube:   '',
  linkedin:  '',
  heroHeadline: 'Experience Luxury Living\nBeyond Expectations',
  heroSubtext:
    'Step into exclusive properties that combine timeless design, modern comfort, and the finest neighborhood amenities.',
};

// Singleton — creates with defaults on first access; merges defaults for legacy docs missing social fields
const get = async () => {
  let doc = await SiteSettingsModel.findOne({});
  if (!doc) doc = await SiteSettingsModel.create(DEFAULTS);
  const o = doc.toObject() as ISiteSettings & { _id?: unknown };
  return {
    ...DEFAULTS,
    ...o,
    notificationEmail:
      (o.notificationEmail && String(o.notificationEmail).trim()) ||
      DEFAULTS.notificationEmail,
  };
};

const update = async (data: Partial<ISiteSettings>) => {
  return await SiteSettingsModel.findOneAndUpdate(
    {},
    { $set: data },
    { upsert: true, new: true }
  );
};

export const siteSettingsService = { get, update };
