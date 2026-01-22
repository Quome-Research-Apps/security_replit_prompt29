import { useParams } from "wouter";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Users,
  BookOpen,
  Calendar,
  DollarSign,
  Lock,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import { useState } from "react";
import type { WriterProfile, Newsletter, Subscription } from "@shared/schema";

interface WriterWithStats extends WriterProfile {
  subscriberCount?: number;
}

export default function WriterProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [showSubscribeDialog, setShowSubscribeDialog] = useState(false);

  const { data: writer, isLoading: writerLoading } = useQuery<WriterWithStats>({
    queryKey: ["/api/writers", id],
  });

  const { data: newsletters, isLoading: newslettersLoading } = useQuery<Newsletter[]>({
    queryKey: ["/api/writers", id, "newsletters"],
    enabled: !!writer,
  });

  const { data: subscription } = useQuery<Subscription | null>({
    queryKey: ["/api/subscriptions", id],
    enabled: isAuthenticated && !!writer,
  });

  const subscribeMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/subscriptions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
      setShowSubscribeDialog(false);
      toast({
        title: "Subscribed!",
        description: "You now have access to all content from this writer.",
      });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("DELETE", `/api/subscriptions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
      toast({ title: "Subscription cancelled" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const formatDate = (date: string | Date | null) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const isSubscribed = subscription?.status === "active";
  const publishedNewsletters = newsletters?.filter((n) => n.isPublished) || [];

  if (writerLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-start gap-6">
              <Skeleton className="h-24 w-24 rounded-full" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!writer) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <Card>
            <CardContent className="p-12 text-center">
              <h3 className="text-lg font-semibold mb-2">Writer not found</h3>
              <p className="text-muted-foreground mb-4">
                This writer profile doesn't exist or has been removed.
              </p>
              <Button asChild>
                <Link href="/writers">Browse Writers</Link>
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Profile Header */}
          <Card className="mb-8">
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row md:items-start gap-6">
                <Avatar className="h-24 w-24 md:h-32 md:w-32">
                  <AvatarImage src={writer.avatarUrl || undefined} alt={writer.displayName} />
                  <AvatarFallback className="bg-primary/10 text-primary text-3xl">
                    {writer.displayName[0]}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1">
                  <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
                    <h1 className="text-3xl font-serif font-bold">{writer.displayName}</h1>
                    {isSubscribed && (
                      <Badge className="w-fit">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Subscribed
                      </Badge>
                    )}
                  </div>

                  {writer.bio && (
                    <p className="text-muted-foreground mb-4">{writer.bio}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {writer.subscriberCount || 0} subscribers
                    </span>
                    <span className="flex items-center gap-1">
                      <BookOpen className="h-4 w-4" />
                      {publishedNewsletters.length} issues
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      ${writer.monthlyPrice}/month
                    </span>
                  </div>

                  {!isSubscribed ? (
                    <Button
                      size="lg"
                      onClick={() => {
                        if (!isAuthenticated) {
                          window.location.href = "/api/login";
                        } else {
                          setShowSubscribeDialog(true);
                        }
                      }}
                      data-testid="button-subscribe"
                    >
                      Subscribe for ${writer.monthlyPrice}/month
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      onClick={() => cancelMutation.mutate()}
                      disabled={cancelMutation.isPending}
                      data-testid="button-cancel-subscription"
                    >
                      Cancel Subscription
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Newsletters */}
          <Tabs defaultValue="all" className="space-y-6">
            <TabsList>
              <TabsTrigger value="all">All Issues</TabsTrigger>
              <TabsTrigger value="recent">Recent</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-4">
              {newslettersLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : publishedNewsletters.length > 0 ? (
                <div className="space-y-4">
                  {publishedNewsletters.map((newsletter) => (
                    <Card key={newsletter.id} className="hover-elevate group">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <Link href={`/newsletter/${newsletter.id}`}>
                              <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                                {newsletter.title}
                              </h3>
                            </Link>
                            <p className="text-muted-foreground mb-3">
                              {newsletter.previewContent}
                            </p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Calendar className="h-3 w-3" />
                              {formatDate(newsletter.publishedAt)}
                              {!isSubscribed && (
                                <>
                                  <span className="mx-2">·</span>
                                  <Lock className="h-3 w-3" />
                                  <span>Subscribe to read full article</span>
                                </>
                              )}
                            </div>
                          </div>
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/newsletter/${newsletter.id}`} data-testid={`link-read-${newsletter.id}`}>
                              {isSubscribed ? "Read" : "Preview"}
                              <ArrowRight className="ml-1 h-3 w-3" />
                            </Link>
                          </Button>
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
                    <p className="text-muted-foreground">
                      This writer hasn't published any newsletters yet. Check back soon!
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="recent" className="space-y-4">
              {publishedNewsletters.slice(0, 5).map((newsletter) => (
                <Card key={newsletter.id} className="hover-elevate group">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <Link href={`/newsletter/${newsletter.id}`}>
                          <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                            {newsletter.title}
                          </h3>
                        </Link>
                        <p className="text-muted-foreground mb-3">
                          {newsletter.previewContent}
                        </p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {formatDate(newsletter.publishedAt)}
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/newsletter/${newsletter.id}`}>
                          {isSubscribed ? "Read" : "Preview"}
                          <ArrowRight className="ml-1 h-3 w-3" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Subscribe Dialog */}
      <Dialog open={showSubscribeDialog} onOpenChange={setShowSubscribeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Subscribe to {writer.displayName}</DialogTitle>
            <DialogDescription>
              Get full access to all newsletters and archive for ${writer.monthlyPrice}/month.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
              <CheckCircle className="h-5 w-5 text-accent" />
              <span>Full access to all content</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
              <CheckCircle className="h-5 w-5 text-accent" />
              <span>Complete archive access</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
              <CheckCircle className="h-5 w-5 text-accent" />
              <span>Email delivery for new issues</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSubscribeDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => subscribeMutation.mutate()}
              disabled={subscribeMutation.isPending}
              data-testid="button-confirm-subscribe"
            >
              {subscribeMutation.isPending ? "Subscribing..." : `Subscribe - $${writer.monthlyPrice}/month`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
