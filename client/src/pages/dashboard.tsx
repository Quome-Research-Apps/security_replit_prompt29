import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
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
import {
  PenTool,
  Plus,
  Users,
  BookOpen,
  DollarSign,
  Edit,
  Trash2,
  Eye,
  Send,
  FileText,
  Calendar,
  MoreVertical,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { WriterProfile, Newsletter, Subscription } from "@shared/schema";

export default function DashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [deleteNewsletterId, setDeleteNewsletterId] = useState<string | null>(null);
  
  const { data: writerProfile, isLoading: profileLoading } = useQuery<WriterProfile>({
    queryKey: ["/api/writer/profile"],
  });
  
  const { data: newsletters, isLoading: newslettersLoading } = useQuery<Newsletter[]>({
    queryKey: ["/api/writer/newsletters"],
    enabled: !!writerProfile,
  });
  
  const { data: subscribers, isLoading: subscribersLoading } = useQuery<Subscription[]>({
    queryKey: ["/api/writer/subscribers"],
    enabled: !!writerProfile,
  });

  const createProfileMutation = useMutation({
    mutationFn: async (data: { displayName: string; bio: string; monthlyPrice: string }) => {
      return apiRequest("POST", "/api/writer/profile", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/writer/profile"] });
      setIsSetupOpen(false);
      toast({ title: "Profile created!", description: "You can now start publishing newsletters." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteNewsletterMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/writer/newsletters/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/writer/newsletters"] });
      setDeleteNewsletterId(null);
      toast({ title: "Newsletter deleted" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const publishMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("POST", `/api/writer/newsletters/${id}/publish`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/writer/newsletters"] });
      toast({ title: "Newsletter published!", description: "Your subscribers have been notified." });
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

  const handleSetupSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createProfileMutation.mutate({
      displayName: formData.get("displayName") as string,
      bio: formData.get("bio") as string,
      monthlyPrice: formData.get("monthlyPrice") as string,
    });
  };

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="space-y-6">
            <Skeleton className="h-10 w-64" />
            <div className="grid md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!writerProfile) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <Card className="border-dashed">
              <CardContent className="p-12 text-center">
                <PenTool className="h-16 w-16 mx-auto text-primary mb-6" />
                <h1 className="text-3xl font-serif font-bold mb-3">Start Your Newsletter</h1>
                <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
                  Set up your writer profile to begin publishing newsletters and growing your audience.
                </p>
                
                <Dialog open={isSetupOpen} onOpenChange={setIsSetupOpen}>
                  <DialogTrigger asChild>
                    <Button size="lg" data-testid="button-setup-profile">
                      <Plus className="mr-2 h-5 w-5" />
                      Create Writer Profile
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Create Your Writer Profile</DialogTitle>
                      <DialogDescription>
                        Set up your public profile that readers will see when they discover your newsletter.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSetupSubmit} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="displayName">Display Name</Label>
                        <Input
                          id="displayName"
                          name="displayName"
                          placeholder="Your writer name"
                          required
                          data-testid="input-display-name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="bio">Bio</Label>
                        <Textarea
                          id="bio"
                          name="bio"
                          placeholder="Tell readers about yourself and your newsletter..."
                          className="resize-none"
                          rows={4}
                          data-testid="input-bio"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="monthlyPrice">Monthly Subscription Price ($)</Label>
                        <Input
                          id="monthlyPrice"
                          name="monthlyPrice"
                          type="number"
                          min="1"
                          step="0.01"
                          defaultValue="5.00"
                          required
                          data-testid="input-price"
                        />
                        <p className="text-xs text-muted-foreground">
                          Set the monthly price for subscribers to access your full content
                        </p>
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={createProfileMutation.isPending} data-testid="button-submit-profile">
                          {createProfileMutation.isPending ? "Creating..." : "Create Profile"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  const publishedCount = newsletters?.filter((n) => n.isPublished).length || 0;
  const draftCount = newsletters?.filter((n) => !n.isPublished).length || 0;
  const subscriberCount = subscribers?.filter((s) => s.status === "active").length || 0;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-1">Writer Dashboard</h1>
            <p className="text-muted-foreground">
              Manage your newsletters and subscribers
            </p>
          </div>
          <Button asChild data-testid="button-new-newsletter">
            <Link href="/editor/new">
              <Plus className="mr-2 h-4 w-4" />
              New Newsletter
            </Link>
          </Button>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Subscribers</p>
                  <p className="text-3xl font-bold">{subscriberCount}</p>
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
                  <p className="text-sm text-muted-foreground">Published</p>
                  <p className="text-3xl font-bold">{publishedCount}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center">
                  <BookOpen className="h-6 w-6 text-accent" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Drafts</p>
                  <p className="text-3xl font-bold">{draftCount}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                  <FileText className="h-6 w-6 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Price/month</p>
                  <p className="text-3xl font-bold">${writerProfile.monthlyPrice}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-accent" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="newsletters" className="space-y-6">
          <TabsList>
            <TabsTrigger value="newsletters" data-testid="tab-newsletters">Newsletters</TabsTrigger>
            <TabsTrigger value="subscribers" data-testid="tab-subscribers">Subscribers</TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="newsletters" className="space-y-4">
            {newslettersLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24" />
                ))}
              </div>
            ) : newsletters && newsletters.length > 0 ? (
              <div className="space-y-4">
                {newsletters.map((newsletter) => (
                  <Card key={newsletter.id} className="hover-elevate">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold truncate">{newsletter.title}</h3>
                            <Badge variant={newsletter.isPublished ? "default" : "secondary"}>
                              {newsletter.isPublished ? "Published" : "Draft"}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground line-clamp-2 mb-3">
                            {newsletter.previewContent}
                          </p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {newsletter.isPublished
                                ? `Published ${formatDate(newsletter.publishedAt)}`
                                : `Created ${formatDate(newsletter.createdAt)}`}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {!newsletter.isPublished && (
                            <Button
                              size="sm"
                              onClick={() => publishMutation.mutate(newsletter.id)}
                              disabled={publishMutation.isPending}
                              data-testid={`button-publish-${newsletter.id}`}
                            >
                              <Send className="mr-1 h-3 w-3" />
                              Publish
                            </Button>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" data-testid={`button-menu-${newsletter.id}`}>
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/newsletter/${newsletter.id}`} className="flex items-center">
                                  <Eye className="mr-2 h-4 w-4" />
                                  View
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/editor/${newsletter.id}`} className="flex items-center">
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => setDeleteNewsletterId(newsletter.id)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No newsletters yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first newsletter to share with your subscribers
                  </p>
                  <Button asChild data-testid="button-create-first">
                    <Link href="/editor/new">
                      <Plus className="mr-2 h-4 w-4" />
                      Create Newsletter
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="subscribers" className="space-y-4">
            {subscribersLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            ) : subscribers && subscribers.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>Active Subscribers</CardTitle>
                  <CardDescription>
                    People who have subscribed to your newsletter
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {subscribers.map((sub) => (
                      <div
                        key={sub.id}
                        className="flex items-center justify-between p-4 rounded-lg border"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                            <Users className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="font-medium">Subscriber</p>
                            <p className="text-sm text-muted-foreground">
                              Since {formatDate(sub.startDate)}
                            </p>
                          </div>
                        </div>
                        <Badge variant={sub.status === "active" ? "default" : "secondary"}>
                          {sub.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No subscribers yet</h3>
                  <p className="text-muted-foreground">
                    Keep publishing great content to attract subscribers
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Profile Settings</CardTitle>
                <CardDescription>
                  Update your writer profile and subscription settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label className="text-sm text-muted-foreground">Display Name</Label>
                    <p className="text-lg font-medium">{writerProfile.displayName}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Monthly Price</Label>
                    <p className="text-lg font-medium">${writerProfile.monthlyPrice}</p>
                  </div>
                </div>
                {writerProfile.bio && (
                  <div>
                    <Label className="text-sm text-muted-foreground">Bio</Label>
                    <p className="mt-1">{writerProfile.bio}</p>
                  </div>
                )}
                <Button variant="outline" asChild data-testid="button-edit-profile">
                  <Link href="/profile/edit">
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Profile
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <AlertDialog open={!!deleteNewsletterId} onOpenChange={() => setDeleteNewsletterId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Newsletter?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your newsletter.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteNewsletterId && deleteNewsletterMutation.mutate(deleteNewsletterId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
