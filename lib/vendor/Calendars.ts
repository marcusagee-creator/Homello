let Calendar: any = null;
try {
  // @ts-ignore
  const lib = require("react-native-calendars");
  Calendar = lib?.Calendar ?? null;
} catch (e) {
  Calendar = null;
}

type DateObject = {
  dateString: string;
  day: number;
  month: number;
  year: number;
  timestamp: number;
};

export { Calendar, DateObject };
