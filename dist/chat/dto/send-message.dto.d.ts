import { MessageType } from '../schemas/message.schema';
export declare class SendMessageDto {
    conversationId: string;
    content: string;
    messageType?: MessageType;
}
