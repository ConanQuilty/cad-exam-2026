/* eslint-disable import/extensions, import/no-absolute-path */
import { SNSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DBEventItem, Event  } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  

  for(const record of event.Records){   
    
    const recordBody = JSON.parse(record.body);        // Parse SQS message
    const snsMessage = JSON.parse(recordBody.Message); // Parse SNS message
    console.log("Record body ", JSON.stringify(snsMessage));

    const attributes = JSON.parse(recordBody.MessageAttributes);

    console.log("Attributes ", JSON.stringify(attributes));

    const eventType = attributes.event_type.Value
    const venueType = attributes.venue_type.Value

    if (eventType === 'Sport' && venueType === 'Theatre'){
      throw new Error("Sport Event cannot occur in Theatre Venue")
    }

    try {
      await ddbDocClient.send(
        new PutCommand({
          TableName: process.env.TABLE_NAME,
          Item: {
            ...snsMessage,
            eventType: eventType,
            venueType: venueType
            
          },
        })
      );
      console.log("Wrote to events table ", JSON.stringify(message), JSON.stringify(attributes));

    } catch (error) {
      console.log(error);
    }
  }
};

