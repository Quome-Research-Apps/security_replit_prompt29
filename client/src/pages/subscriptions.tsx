import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, BookOpen, Calendar, DollarSign, ArrowRight, XCircle } from "lucide-react";
import { useState } from "react";
import type { Subscription, WriterProfile } from "@shared/schema";

interface SubscriptionWithWriter extends Subscription {
  writer?: WriterProfile;
}

export default function SubscriptionsPage() {
  const { toast } = useToast();
  const [cancelSubId, setCancelSubId] = useState<string | null>(null);
  const [cancelWriterId, setCancelWriterId] = useState<string | null>(null);

  const { data: subscriptions, isLoading } = useQuery<SubscriptionWithWriter[]>({
    queryKey: ["/api/subscriptions"],
  });

  const cancelMutation = useMutation({
    mutationFn: async (writerId: string) => {
      return apiRequest("DELETE", `/api/subscriptions/${writerId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
      setCancelSubId(null);
      setCancelWriterId(null);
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

  const activeSubscriptions = subscriptions?.filter((s) => s.status === "active") || [];
  const cancelledSubscriptions = subscriptions?.filter((s) => s.status !== "active") || [];

  const totalMonthly = activeSubscriptions.reduce((sum, sub) => {
    return sum + (parseFloat(sub.writer?.monthlyPrice || "0") || 0);
  }, 0);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-serif font-bold mb-2">My Subscriptions</h1>
            <p className="text-muted-foreground">
              Manage your newsletter subscriptions
            </p>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active Subscriptions</p>
                    <p className="text-3xl font-bold">{activeSubscriptions.length}</p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Monthly Total</p>
                    <p className="text-3xl font-bold">${totalMonthly.toFixed(2)}</p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center">
                    <DollarSign className="h-6 w-6 text-accent" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Archive Access</p>
                    <p className="text-3xl font-bold">Unlimited</p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                    <BookOpen className="h-6 w-6 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Subscriptions */}
          <Tabs defaultValue="active" className="space-y-6">
            <TabsList>
              <TabsTrigger value="active" data-testid="tab-active">
                Active ({activeSubscriptions.length})
              </TabsTrigger>
              <TabsTrigger value="cancelled" data-testid="tab-cancelled">
                Past ({cancelledSubscriptions.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="active" className="space-y-4">
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-24" />
                  ))}
                </div>
              ) : activeSubscriptions.length > 0 ? (
                <div className="space-y-4">
                  {activeSubscriptions.map((sub) => (
                    <Card key={sub.id} className="hover-elevate">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between gap-4">
                          <Link
                            href={`/writer/${sub.writerId}`}
                            className="flex items-center gap-4 flex-1 min-w-0"
                          >
                            <Avatar className="h-14 w-14">
                              <AvatarImage src={sub.writer?.avatarUrl || undefined} />
                              <AvatarFallback className="bg-primary/10 text-primary text-lg">
                                {sub.writer?.displayName?.[0] || "W"}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <h3 className="font-semibold truncate">
                                {sub.writer?.displayName || "Writer"}
                              </h3>
                              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <DollarSign className="h-3 w-3" />
                                  ${sub.writer?.monthlyPrice}/month
                                </span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  Since {formatDate(sub.startDate)}
                                </span>
                              </div>
                            </div>
                          </Link>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/writer/${sub.writerId}`} data-testid={`link-view-${sub.id}`}>
                                View
                                <ArrowRight className="ml-1 h-3 w-3" />
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              onClick={() => {
                                setCancelSubId(sub.id);
                                setCancelWriterId(sub.writerId);
                              }}
                              data-testid={`button-cancel-${sub.id}`}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Users className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No active subscriptions</h3>
                    <p className="text-muted-foreground mb-4">
                      Subscribe to writers to access their premium content
                    </p>
                    <Button asChild data-testid="button-browse">
                      <Link href="/writers">Browse Writers</Link>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="cancelled" className="space-y-4">
              {cancelledSubscriptions.length > 0 ? (
                <div className="space-y-4">
                  {cancelledSubscriptions.map((sub) => (
                    <Card key={sub.id} className="opacity-60">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                            <Avatar className="h-14 w-14">
                              <AvatarImage src={sub.writer?.avatarUrl || undefined} />
                              <AvatarFallback className="bg-muted text-muted-foreground text-lg">
                                {sub.writer?.displayName?.[0] || "W"}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <h3 className="font-semibold truncate">
                                {sub.writer?.displayName || "Writer"}
                              </h3>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Badge variant="secondary">{sub.status}</Badge>
                                <span>Ended {formatDate(sub.endDate)}</span>
                              </div>
                            </div>
                          </div>
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/writer/${sub.writerId}`}>
                              Resubscribe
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
                    <h3 className="text-lg font-semibold mb-2">No past subscriptions</h3>
                    <p className="text-muted-foreground">
                      Cancelled subscriptions will appear here
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Cancel Dialog */}
      <AlertDialog open={!!cancelSubId} onOpenChange={() => {
        setCancelSubId(null);
        setCancelWriterId(null);
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Subscription?</AlertDialogTitle>
            <AlertDialogDescription>
              You will lose access to this writer's full content and archive at the end of your current billing period.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Subscription</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => cancelWriterId && cancelMutation.mutate(cancelWriterId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Cancel Subscription
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
