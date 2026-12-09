import { SQSHandler } from "aws-lambda";


export const handler: SQSHandler = async (event) => {
  console.log("Event Rejected: ", JSON.stringify(event));

};
