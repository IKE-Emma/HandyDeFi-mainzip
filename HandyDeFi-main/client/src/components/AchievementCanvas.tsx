import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { Achievement } from '@shared/schema';

interface AchievementCanvasProps {
  handymanId: string;
}

export default function AchievementCanvas({ handymanId }: AchievementCanvasProps) {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [pixelMap, setPixelMap] = useState<Map<string, Achievement>>(new Map());

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const res = await fetch(`/api/achievements/${handymanId}`);
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setAchievements(data);

        // Build pixel map for quick lookup
        const map = new Map<string, Achievement>();
        data.forEach((achievement: Achievement) => {
          map.set(`${achievement.x},${achievement.y}`, achievement);
        });
        setPixelMap(map);
      } catch (err) {
        console.error('Error fetching achievements:', err);
      } finally {
        setLoading(false);
      }
    };

    if (handymanId) {
      fetchAchievements();
    }
  }, [handymanId]);

  const getRatingColor = (rating: number) => {
    // Color based on 1-5 star rating
    if (rating >= 5) return { r: 34, g: 197, b: 94 }; // green
    if (rating >= 4) return { r: 59, g: 130, b: 246 }; // blue
    if (rating >= 3) return { r: 234, g: 179, b: 8 }; // yellow
    if (rating >= 2) return { r: 249, g: 115, b: 22 }; // orange
    return { r: 239, g: 68, b: 68 }; // red
  };

  const getRatingLabel = (rating: number) => {
    return ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent', ''][Math.max(0, Math.min(5, rating - 1))];
  };

  if (loading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Achievement Canvas</CardTitle>
          <CardDescription>Your work history visualization</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">Loading achievements...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Achievement Canvas</CardTitle>
        <CardDescription>
          {achievements.length} completed {achievements.length === 1 ? 'job' : 'jobs'} - Each pixel represents a job, colored by rating
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Canvas Grid */}
        <div className="border rounded-lg p-4 bg-muted/20 overflow-auto max-h-96">
          <div 
            className="inline-grid gap-0.5"
            style={{
              gridTemplateColumns: 'repeat(10, minmax(20px, 1fr))',
              width: 'fit-content',
            }}
            data-testid="canvas-grid"
          >
            {Array.from({ length: 100 }).map((_, idx) => {
              const x = idx % 10;
              const y = Math.floor(idx / 10);
              const key = `${x},${y}`;
              const achievement = pixelMap.get(key);

              if (achievement) {
                return (
                  <Tooltip key={key}>
                    <TooltipTrigger asChild>
                      <div
                        className="w-5 h-5 border border-border/20 rounded-sm cursor-pointer hover:opacity-75 transition-opacity"
                        style={{
                          backgroundColor: `rgb(${achievement.r}, ${achievement.g}, ${achievement.b})`,
                        }}
                        data-testid={`pixel-${x}-${y}-filled`}
                      />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <div className="text-sm">
                        <p className="font-semibold">{achievement.jobTitle}</p>
                        <p className="text-xs text-muted-foreground">by {achievement.clientName}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {achievement.rating}★ {getRatingLabel(achievement.rating)}
                          </Badge>
                        </div>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                );
              }
              return (
                <div
                  key={key}
                  className="w-5 h-5 border border-border/20 rounded-sm bg-gray-200"
                  data-testid={`pixel-${x}-${y}`}
                />
              );
            })}
          </div>
        </div>

        {/* Stats */}
        {achievements.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
            <div className="bg-muted/30 p-3 rounded-lg">
              <div className="text-xs text-muted-foreground uppercase font-bold">Total Jobs</div>
              <div className="text-lg font-bold">{achievements.length}</div>
            </div>
            <div className="bg-muted/30 p-3 rounded-lg">
              <div className="text-xs text-muted-foreground uppercase font-bold">Avg Rating</div>
              <div className="text-lg font-bold">
                {(achievements.reduce((sum, a) => sum + a.rating, 0) / achievements.length).toFixed(1)}★
              </div>
            </div>
            <div className="bg-muted/30 p-3 rounded-lg">
              <div className="text-xs text-muted-foreground uppercase font-bold">5-Star Jobs</div>
              <div className="text-lg font-bold">{achievements.filter(a => a.rating === 5).length}</div>
            </div>
            <div className="bg-muted/30 p-3 rounded-lg">
              <div className="text-xs text-muted-foreground uppercase font-bold">Canvas Fill</div>
              <div className="text-lg font-bold">{Math.round((achievements.length / 100) * 100)}%</div>
            </div>
          </div>
        )}

        {achievements.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <p>No achievements yet. Complete your first job to see it here!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
