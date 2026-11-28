// Dormant staging integration. Do not enable until Auth confirmation, CAPTCHA,
// legal notices, approved redirect URL and provisioning endpoint are verified.
export const REGISTRATION_ENABLED = false;
export async function registerTrial({client, company, fullName, email, password, captchaToken, redirectUrl, acceptedTerms, acknowledgedPrivacy}) {
  if (!REGISTRATION_ENABLED) throw new Error('Registration is not open.');
  if (!client || acceptedTerms!==true || acknowledgedPrivacy!==true || !captchaToken) throw new Error('Complete all registration checks.');
  const name=String(company||'').trim(), person=String(fullName||'').trim(), address=String(email||'').trim();
  if(name.length<2||name.length>160||person.length<2||person.length>160||!address.includes('@')||typeof password!=='string'||password.length<12) throw new Error('Check registration details.');
  const redirect=new URL(redirectUrl);
  if(redirect.protocol!=='https:'||redirect.origin!==window.location.origin||redirect.pathname!==new URL('activate.html',window.location.href).pathname) throw new Error('Unexpected verification redirect.');
  const {data,error}=await client.auth.signUp({email:address,password,options:{emailRedirectTo:redirect.href,captchaToken,data:{trial_company_name:name,trial_contact_name:person}}});
  if(error)throw error;
  if(data.session){await client.auth.signOut({scope:'local'});throw new Error('Email confirmation must be enabled before registration opens.');}
  return {message:'If registration can proceed, check your inbox for a confirmation email.'};
}
export async function activateTrial({client, company, fullName, termsVersion, privacyVersion, acceptedTerms, acknowledgedPrivacy}) {
  if (!REGISTRATION_ENABLED) throw new Error('Registration is not open.');
  if(!client||acceptedTerms!==true||acknowledgedPrivacy!==true||typeof termsVersion!=='string'||!termsVersion.trim()||typeof privacyVersion!=='string'||!privacyVersion.trim())throw Error('Review the current legal notices and confirm both acknowledgements.');
  const {data,error}=await client.auth.getUser();
  if(error||!data?.user?.email_confirmed_at)throw new Error('Verify your email and sign in first.');
  const name=String(company||'').trim(), person=String(fullName||'').trim();
  if(name.length<2||name.length>160||person.length<2||person.length>160)throw new Error('Confirm your company and contact name.');
  const result=await client.rpc('provision_trial_company',{p_name:name,p_full_name:person,p_terms_version:termsVersion,p_privacy_version:privacyVersion,p_accept_terms:true,p_ack_privacy:true});
  if(result.error)throw result.error;
  return result.data;
}
