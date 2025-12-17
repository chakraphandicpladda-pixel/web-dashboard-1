export interface ChatRecord {
  userID: string;
  displayName?: string; // Note: camelCase as returned by API
  conversation: string;
  aiResponse: string;
  date: string;
}

export interface ProcessedChatRecord extends ChatRecord {
  parsedDate: Date;
  hour: number;
  formattedDate: string;
  formattedTime: string;
}

export interface FilterState {
  startDate: Date | undefined;
  endDate: Date | undefined;
  searchQuery: string;
}
