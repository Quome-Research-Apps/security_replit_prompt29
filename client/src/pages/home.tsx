import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { BookOpen, ArrowRight, Calendar, Clock } from "lucide-react";
import type { WriterProfile, Newsletter, Subscription } from "@shared/schema";

interface FeedItem {
  newsletter: Newsletter;
  writer: WriterProfile;
}

export default function HomePage() {
  const { user } = useAuth();
  
  const { data: subscriptions, isLoading: subsLoading } = useQuery<Subscription[]>({
    queryKey: ["/api/subscriptions"],
  });
  
  const { data: feed, isLoading: feedLoading } = useQuery<FeedItem[]>({
    queryKey: ["/api/feed"],
  });

  const formatDate = (date: string | Date | null) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold mb-2">
            Welcome back, {user?.firstName || "Reader"}
          </h1>
          <p className="text-muted-foreground">
            Catch up on the latest from your favorite writers
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Feed */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Latest from your subscriptions</h2>
            </div>
            
            {feedLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <div className="flex gap-4">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div className="flex-1 space-y-3">
                          <Skeleton className="h-5 w-1/2" />
                          <Skeleton className="h-4 w-full" />
                          <Skeleton className="h-4 w-3/4" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : feed && feed.length > 0 ? (
              <div className="space-y-4">
                {feed.map((item) => (
                  <Card key={item.newsletter.id} className="hover-elevate group">
                    <CardContent className="p-6">
                      <div className="flex gap-4">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={item.writer.avatarUrl || undefined} />
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {item.writer.displayName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Link href={`/writer/${item.writer.id}`} className="font-medium hover:text-primary">
                              {item.writer.displayName}
                            </Link>
                            <span className="text-muted-foreground">·</span>
                            <span className="text-sm text-muted-foreground flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(item.newsletter.publishedAt)}
                            </span>
                          </div>
                          <Link href={`/newsletter/${item.newsletter.id}`} data-testid={`link-newsletter-${item.newsletter.id}`}>
                            <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
                              {item.newsletter.title}
                            </h3>
                          </Link>
                          <p className="text-muted-foreground line-clamp-2">
                            {item.newsletter.previewContent}
                          </p>
                          <div className="mt-4">
                            <Button variant="ghost" size="sm" asChild className="gap-1">
                              <Link href={`/newsletter/${item.newsletter.id}`}>
                                Read more
                                <ArrowRight className="h-3 w-3" />
                              </Link>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <BookOpen className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No newsletters yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Subscribe to writers to see their latest newsletters here
                  </p>
                  <Button asChild data-testid="button-discover-writers">
                    <Link href="/writers">Discover Writers</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Subscriptions */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Your Subscriptions</CardTitle>
                <CardDescription>Writers you're supporting</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {subsLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center gap-3">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="flex-1">
                          <Skeleton className="h-4 w-24" />
                          <Skeleton className="h-3 w-16 mt-1" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : subscriptions && subscriptions.length > 0 ? (
                  subscriptions.slice(0, 5).map((sub) => (
                    <Link
                      key={sub.id}
                      href={`/writer/${sub.writerId}`}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors"
                      data-testid={`link-subscription-${sub.id}`}
                    >
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary/10 text-primary text-sm">W</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">Writer</div>
                        <Badge variant="secondary" className="text-xs">
                          {sub.status}
                        </Badge>
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground mb-3">
                      No subscriptions yet
                    </p>
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/writers">Browse Writers</Link>
                    </Button>
                  </div>
                )}
                
                {subscriptions && subscriptions.length > 5 && (
                  <Button variant="ghost" size="sm" className="w-full mt-2" asChild>
                    <Link href="/subscriptions">
                      View all ({subscriptions.length})
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start" asChild data-testid="button-manage-subscriptions">
                  <Link href="/subscriptions">
                    <BookOpen className="mr-2 h-4 w-4" />
                    Manage Subscriptions
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start" asChild data-testid="button-start-writing">
                  <Link href="/dashboard">
                    <Clock className="mr-2 h-4 w-4" />
                    Start Writing
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
