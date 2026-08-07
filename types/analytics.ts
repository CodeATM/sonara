export interface DashboardDailyCount {
  date: string;
  count: number;
}

export interface DashboardTweetStats {
  total: number;
  savedToday: number;
  last7Days: number;
  prev7Days: number;
  trend7d: number;
  daily: DashboardDailyCount[];
}

export interface DashboardCollectionStats {
  total: number;
  largest: { id: string; name: string; tweetCount: number } | null;
  recentlyUpdated: { id: string; name: string; updatedAt: string } | null;
}

export interface DashboardStats {
  tweets: DashboardTweetStats;
  collections: DashboardCollectionStats;
}
