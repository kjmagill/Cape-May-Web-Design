// Shared validation for Shore Visibility form submissions.
// Plain owner language errors, no pricing, no guarantees.
export const BUSINESS_TYPES = [
  'Contractor or home service', 'Painter', 'Restaurant or food', 'Rental or lodging',
  'Professional service', 'Auto or marine service', 'Shop or store', 'Other local business',
];
const clean = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
export function validateSubmission(body) {
  const data = {
    business: clean(body?.business, 120),
    town: clean(body?.town, 80),
    website: clean(body?.website, 200),
    noWebsite: body?.noWebsite === true,
    businessType: clean(body?.businessType, 60),
    serviceTerm: clean(body?.serviceTerm, 80),
    email: clean(body?.email, 160).toLowerCase(),
    phone: clean(body?.phone, 30),
    honeypot: clean(body?.companyFax, 80),
  };
  const errors = {};
  if (!data.business) errors.business = 'Please type your business name.';
  if (!data.town) errors.town = 'Please type your town.';
  if (!data.noWebsite && !/^[^\s]+\.[^\s]{2,}$/.test(data.website.replace(/^https?:\/\//i, '')))
    errors.website = 'That website address looks incomplete. It should look like yourbusiness.com.';
  if (!BUSINESS_TYPES.includes(data.businessType)) errors.businessType = 'Please pick the closest kind of business.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'That email address looks incomplete.';
  if (data.phone && data.phone.replace(/\D/g, '').length < 7) errors.phone = 'That phone number looks incomplete, or leave it blank.';
  return { data, errors, ok: Object.keys(errors).length === 0 };
}
