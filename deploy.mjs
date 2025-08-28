import { ethers } from "ethers";

const provider = new ethers.JsonRpcProvider();
import { JsonRpcProvider, Wallet, ContractFactory } from "ethers";
import solc from "solc";
import fsExtra from "fs-extra";
const { readFileSync } = fsExtra;
import "dotenv/config";
// import dotenv from "dotenv";
// dotenv.config();

async function main() {
   let provider = new JsonRpcProvider(process.env.RPC_URL);
   //CONNECT WALLET
   let wallet = new Wallet(process.env.PRIVATE_KEY, provider);

   // //READ ENCRYPTED FILE
   // const encryptedJson = fsExtra.readFileSync("./.encryptedKey.json", "utf8");
   // //DECRYPT WALLET FROM ENCRYPT FILE
   // console.log("GETTING WALLET");
   // let wallet = Wallet.fromEncryptedJsonSync(encryptedJson, "password");

   console.log("GET WALLET");

   wallet = wallet.connect(provider);
   console.log("Wallet:", wallet.address);

   const abi = readFileSync("./SimpleStorage_sol_SimpleStorage.abi", "utf8");
   const binary = readFileSync("./SimpleStorage_sol_SimpleStorage.bin", "utf8");
   const contractFactory = new ContractFactory(abi, binary, wallet);
   console.log("Deploying, please wait...");

   //const contract = await contractFactory.deploy();
   const contract = await contractFactory.deploy({
      maxFeePerGas: ethers.parseUnits("100", "gwei"),
      maxPriorityFeePerGas: ethers.parseUnits("2", "gwei"),
   });
   await contract.waitForDeployment();
   //Returned after the transaction is mined and included in a block
   const receipt = contract.deploymentTransaction();

   const nonce1 = await wallet.getNonce();

   console.log("Nonce from wallet.getNonce():", nonce1);
   //CREATING A TX -> https://chatgpt.com/c/6896b1f8-dc98-8333-a5c6-d9cf118e8802

   console.log(`Contract 1 deployed to ${contract.target}`);

   //DEPLOING NEW CONTRACT #cahge BYTECODE FOR EXECUTION

   //  const bytecode = "0x60806040...";
   //  // Get nonce for wallet address
   //  const nonce = await wallet.getNonce();
   //  // Build raw transaction object
   //  const tx = {
   //     nonce: nonce,
   //     gasPrice: 100_000_000_000n,
   //     gasLimit: 1_000_000n,
   //     to: null, // null = contract deployment
   //     value: 0n,
   //     data: bytecode,
   //     chainId: 1337, // example: localhost chainId
   //  };

   //  // Sign and send the transaction
   //  const signedTx = await wallet.signTransaction(tx);
   //  const txResponse = await provider.broadcastTransaction(signedTx);
   //  console.log("Tx hash:", txResponse.hash);
   //  // Wait for 1 confirmation (mined)
   //  const areceipt = await txResponse.wait(1);
   //  console.log("Contract deployed at:", areceipt.contractAddress);

   //FUNCTIONS
   const currentFavoriteNumber = await contract.retrieve();
   console.log(`Current Favorite Number: ${currentFavoriteNumber}`);

   console.log("Updating favorite number...");
   const txResponse = await contract.store(2);
   const txReceipt = await txResponse.wait();

   console.log(`Transaction mined in block ${txReceipt.blockNumber}`);

   const updatedNumber = await contract.retrieve();
   console.log(`New Favorite Number: ${updatedNumber}`);
}

main()
   .then(() => process.exit(0))
   .catch((error) => {
      console.error(error);
      process.exit(1);
   });

// Create factory →

// Call deploy() → get contract object + tx response (pending) →

// Wait for confirmation → get receipt (final details) →

// Contract deployed and ready
