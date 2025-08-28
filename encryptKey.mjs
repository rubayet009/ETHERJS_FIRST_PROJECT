import { Wallet } from "ethers";
import fsExtra from "fs-extra";

import dotenv from "dotenv";
dotenv.config();

async function main() {
   const PRIVATE_KEY = process.env.PRIVATE_KEY;
   const PASS = process.env.PASS;
   if (!PRIVATE_KEY) {
      throw new Error("PRIVATE_KEY not set in .env");
   }

   if (!PASS) {
      throw new Error("PASSWORD not set in .env");
   }
   const wallet = new Wallet(PRIVATE_KEY);

   //wallet.encrypt(password, progressCallback?) → take that wallet’s private key and encrypt it into a JSON keystore file that you can store safely
   const encryptedJsonKey = await wallet.encrypt(
      PASS
      // ,(progress) => {
      //    console.log(`Encryption progress: ${Math.round(progress * 100)}%`);
      // }
   );
   console.log("Encryption progress: 100%");
   console.log(encryptedJsonKey);
   fsExtra.writeFileSync("./.encryptedKey.json", encryptedJsonKey);
}

main()
   .then(() => process.exit(0))
   .catch((error) => {
      console.error(error);
      process.exit(1);
   });
