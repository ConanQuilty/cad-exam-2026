/* eslint-disable import/extensions, import/no-absolute-path */
import { SNSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DBEventItem, Event  } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  for(const record of event.Records){   
    const message = JSON.parse(record.Sns.Message);
    const attributes = record.Sns.MessageAttributes

    try {
      await ddbDocClient.send(
        new PutCommand({
          TableName: process.env.TABLE_NAME,
          Item: {
            ...message,
            eventType: attributes.event_type.Value,
            venueType: attributes.venue_type.Value
            
          },
        })
      );
      console.log("Wrote to events table ", JSON.stringify(message), JSON.stringify(attributes));

    } catch (error) {
      console.log(error);
    }
  }
};

