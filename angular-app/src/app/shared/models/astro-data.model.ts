/**
 * Planet Details Model
 */
export interface PlanetDetail {
  name: string;
  sign: string;
  degree: string;
  nakshatra: string;
  house: string;
  isRetrograde: boolean;
}

/**
 * Chart Data Model
 */
export interface ChartData {
  houses: {
    [key: number]: {
      planets: string[];
    };
  };
}

/**
 * Moon Sign Model
 */
export interface MoonSign {
  sign: string;
  nakshatra: string;
  pada: string;
}

/**
 * Dasha Period Model
 */
export interface DashaPeriod {
  level: string;
  planet: string;
  startDate: string;
  endDate: string;
}

/**
 * Friendship Table Model
 */
export interface FriendshipTable {
  planet: string;
  friends: string[];
  neutral: string[];
  enemies: string[];
  intimateFriend?: string[];
  bitterEnemy?: string[];
}

/**
 * Panchang Data Model
 */
export interface PanchangData {
  day: string;
  tithi: string;
  nakshatra: string;
  yog: string;
  karan: string;
  vedicSunrise: string;
  vedicSunset: string;
}

/**
 * Birth Details Data Model
 */
export interface BirthDetailsData {
  date: string;
  time: string;
  latitude: string;
  longitude: string;
  timezone: string;
  ayanamsha: string;
  sunrise: string;
  sunset: string;
}

/**
 * Ascendant Report Model
 */
export interface AscendantReport {
  ascendant: string;
  report: string;
}

/**
 * Complete Astrology Data Model
 */
export interface AstroData {
  birthDetailsData: BirthDetailsData;
  panchangData: PanchangData;
  planetDetails: PlanetDetail[];
  d1Chart: ChartData;
  d9Chart: ChartData;
  moonSign: MoonSign;
  vdasha: DashaPeriod[];
  friendshipData?: {
    permanentTable: FriendshipTable[];
    temporaryTable: FriendshipTable[];
    fiveFoldTable: FriendshipTable[];
  };
  ascendantReport: AscendantReport;
  d1ChartImage?: string;
  d9ChartImage?: string;
  chalitChartImage?: string;
}
