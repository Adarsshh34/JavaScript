Auth Service

User Management Module - it manage user signup and login flow
PART 1:

step 1: Validate input
  valid email?
  valid phone?
  strong password?
step 2: Check if user already exists
  select * from users Where email = *
    if user exist -> throw error
step 3: Generate Salt
  salt = random string unique to each user
  eg. ajsdih6af5fa5c1
step 4: Hash Password
  we never store password
  hashedpassword = bcrypt(password + salt)

PART 2:

step 1: find user by email
  select password_hash, salt from users where email = ?
  inputhash =bcrypt(inputhash + salt)

** Security best practise **
    use strong hasing bcrypt/argon2/scrypt never use md5 or sha1
    use https
    rate limiting -> 5 login attempts per min per ip
    never log password even bcrypt

# why we use salt 
  - if 2 user has same password has hash would be created for both 
  -  salt is random for each user so there hash will be different even after having same password
  - so hacker can't guess password

# why we hash the password not encrypt/decrypt the password
Hashing -> one way
Encryption -> Two way

# If DB is stolen/hack, attachker will get hash & salt 

# we send plain password to BE -> what if man-in-the-middle attack happens
  since we are using https your packets are encrypted so hacker can't decrypt it
  https make to sure that packet are encrypted and safe

  HTTPS uses TLS (Transport Layer Security).

Here's how TLS protects your credentials:
1. Client and server perform a TLS handshake.
2. Server presents its digital certificate.
3. Browser validates the certificate against trusted Certificate Authorities.
4. They establish shared session encryption keys.
5. All HTTP communication is encrypted using those keys.

Token Manager Module - JWT and refresh token

OPT / Email / SMS Module
  1.how otp is generated ->
    to generate otp we must use crypto-secure randome generator
    we should not use Math.random has it predictable and can be brute forced 
  2.where to store otp ->
    otp is temporary so storing in DB is wrong (otp valid only for few mins storing in db in waste of resource)
    correct place is Redis(in-memory)
    why redis?
      - high performance
      - Built-in expiry
      - can handle millions of otps
      - low latency
      - prevent polluting db
  3.how otp is stored in redis?
    in redis we store data in key-value pair
    key : OTP:robin@gmail.com
    value: bcrypt(123456)
    TTL: 2 minutes
  you always store hash otp, not plain text. if redis is hacked attacker get full otp
  4. Sending OTP Email/SMS
  the module never send sms/email directly it uses service prodvider
  User -> Auth Api -> OTP generator -> Redis <-> OTP validator
                                          |  
                                       kafka/queue
                                           |                           
                                      notification worker
                                           |
                                      SMS/Email Provider
                                           |
                                         User
    rate limiting to otp to prevent attack
    user request otp frequently -> do not allow
    Prevent OTP reuse
      delete otp key

  Session Store
  Where is the encryption key stored?
  use a key management Service (KMS)
  if AWS -> AWS KMS
  if GCP -> Google Cloud KMS
  if Azure -> Azure key vault
why use KMS instead of storing key in DB : bacause KMS Provides
  key access policy -> only Auth Service can read/decrypt
  other microservices cannot touch keys
  audit logging 

OAuth Login 
step 1: user click "Login with Google"
browser goes directly to google OAuth URL:
https://accounts.google.com/o/oauth2?client_id=XYZ&redirect_uri=ABC&scope=email+profile
step 2: google ask user to login/give permission
 enter email/password
"allow this app to access your name and email"
step 3 : google redirect back to your server with a code
  this code is user data 
  this is just a temporay token  valid for 1 min
once you get this token u have to send this token to google api
google will validated it (just like otp verification) and send JWT token
step 4: Backend checks if user exist in your DB
 case a: first time using google login
          create a new user record
          store google user id 
          mark provider as "Google"
case b: user already exist 
maybe user signed up earlier  with email/password
and they click on "Login with Google "
  you link account 
      if google email  = your email
      you create a mapping provider -> userid: 1838
now user can login with password or with google  
  
