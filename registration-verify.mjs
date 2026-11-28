// Closed-preview verification helper. Public signup remains disabled.
import {REGISTRATION_ENABLED} from './registration-auth.mjs';
export async function verifyRegistrationEmail(options){
  if(!REGISTRATION_ENABLED)throw Error('Registration is not open.');
  const {client,email,token}=options;
  const address=String(email||'').trim();
  const otp=String(token||'').trim();
  if(!client||!address.includes('@')||!/^\d{6,8}$/.test(otp))throw Error('Enter your email and verification code.');
  const {data,error}=await client.auth.verifyOtp({email:address,token:otp,type:'email'});
  if(error||!data?.session)throw Error('Verification failed. Check the code or request a new one.');
  const verified=await client.auth.getUser();
  if(verified.error||!verified.data?.user?.email_confirmed_at)throw Error('Email confirmation could not be verified.');
  return {verified:true};
}
