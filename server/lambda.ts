import serverlessExpress from "@vendia/serverless-express";
import { createApp } from "./app";

let serverlessExpressInstance: any;

export const handler = async (event: any, context: any) => {
  if (!serverlessExpressInstance) {
    const app = await createApp();
    serverlessExpressInstance = serverlessExpress({ app });
  }
  return serverlessExpressInstance(event, context);
};
