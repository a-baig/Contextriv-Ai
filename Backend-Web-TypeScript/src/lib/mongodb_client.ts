import { MongoClient } from "mongodb";


const MONGODB_URI = process.env.MONGODB_URI;
const NODE_ENVIRONMENT = process.env.NODE_ENV ?? "development";

if(!MONGODB_URI){
    throw new Error("MONGODB_URI is not defined in environment variables.");
}

const options = {};

let client: MongoClient;
let clientPromise : Promise<MongoClient>;

if (NODE_ENVIRONMENT === "development") {
  if (!global._mongoClientPromise) {
    client = new MongoClient(MONGODB_URI, options);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(MONGODB_URI, options);
  clientPromise = client.connect();
}

export default clientPromise;
