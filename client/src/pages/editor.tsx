import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Save, Send, Eye } from "lucide-react";
import { Link } from "wouter";
import type { Newsletter } from "@shared/schema";

export default function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const isNew = id === "new";

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [previewContent, setPreviewContent] = useState("");

  const { data: newsletter, isLoading } = useQuery<Newsletter>({
    queryKey: ["/api/writer/newsletters", id],
    enabled: !isNew,
  });

  useEffect(() => {
    if (newsletter) {
      setTitle(newsletter.title);
      setContent(newsletter.content);
      setPreviewContent(newsletter.previewContent);
    }
  }, [newsletter]);

  const saveMutation = useMutation({
    mutationFn: async (data: { title: string; content: string; previewContent: string }) => {
      if (isNew) {
        return apiRequest("POST", "/api/writer/newsletters", data);
      }
      return apiRequest("PATCH", `/api/writer/newsletters/${id}`, data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/writer/newsletters"] });
      toast({ title: isNew ? "Newsletter created!" : "Changes saved" });
      if (isNew && data?.id) {
        setLocation(`/editor/${data.id}`);
      }
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const publishMutation = useMutation({
    mutationFn: async () => {
      await saveMutation.mutateAsync({ title, content, previewContent });
      return apiRequest("POST", `/api/writer/newsletters/${id}/publish`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/writer/newsletters"] });
      toast({
        title: "Newsletter published!",
        description: "Your subscribers have been notified.",
      });
      setLocation("/dashboard");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleSave = () => {
    if (!title.trim()) {
      toast({ title: "Error", description: "Please enter a title", variant: "destructive" });
      return;
    }
    if (!content.trim()) {
      toast({ title: "Error", description: "Please enter content", variant: "destructive" });
      return;
    }
    saveMutation.mutate({ title, content, previewContent: previewContent || content.slice(0, 300) });
  };

  const handlePublish = () => {
    if (!title.trim() || !content.trim()) {
      toast({ title: "Error", description: "Please fill in all fields", variant: "destructive" });
      return;
    }
    if (isNew) {
      toast({
        title: "Save first",
        description: "Please save the newsletter before publishing",
        variant: "destructive",
      });
      return;
    }
    publishMutation.mutate();
  };

  const autoGeneratePreview = () => {
    const firstParagraph = content.split("\n\n")[0];
    setPreviewContent(firstParagraph || content.slice(0, 300));
  };

  if (!isNew && isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto space-y-6">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-[400px] w-full" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between gap-4 mb-8">
            <Button variant="ghost" asChild data-testid="button-back-editor">
              <Link href="/dashboard">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Link>
            </Button>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={handleSave}
                disabled={saveMutation.isPending}
                data-testid="button-save"
              >
                <Save className="mr-2 h-4 w-4" />
                {saveMutation.isPending ? "Saving..." : "Save Draft"}
              </Button>
              {!isNew && !newsletter?.isPublished && (
                <Button
                  onClick={handlePublish}
                  disabled={publishMutation.isPending}
                  data-testid="button-publish"
                >
                  <Send className="mr-2 h-4 w-4" />
                  {publishMutation.isPending ? "Publishing..." : "Publish"}
                </Button>
              )}
              {newsletter?.isPublished && (
                <Button variant="secondary" asChild>
                  <Link href={`/newsletter/${id}`}>
                    <Eye className="mr-2 h-4 w-4" />
                    View Published
                  </Link>
                </Button>
              )}
            </div>
          </div>

          {/* Editor */}
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6 space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-lg">Title</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter a compelling title..."
                    className="text-xl font-semibold h-14"
                    data-testid="input-title"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="preview" className="text-lg">Free Preview</Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={autoGeneratePreview}
                      data-testid="button-auto-preview"
                    >
                      Auto-generate from content
                    </Button>
                  </div>
                  <Textarea
                    id="preview"
                    value={previewContent}
                    onChange={(e) => setPreviewContent(e.target.value)}
                    placeholder="This is what non-subscribers will see..."
                    className="min-h-[100px] resize-none"
                    data-testid="input-preview"
                  />
                  <p className="text-xs text-muted-foreground">
                    This preview is visible to everyone. Use it to hook readers into subscribing.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="content" className="text-lg">Full Content</Label>
                  <Textarea
                    id="content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write your newsletter content here...

Share your insights, stories, and ideas with your subscribers. This is your space to connect with your audience."
                    className="min-h-[400px] resize-y font-serif text-lg leading-relaxed"
                    data-testid="input-content"
                  />
                  <p className="text-xs text-muted-foreground">
                    Only subscribers can see the full content.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Tips */}
            <Card className="bg-muted/50">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3">Writing Tips</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Start with a strong hook in your preview to attract subscribers</li>
                  <li>• Use short paragraphs and clear headings for easy reading</li>
                  <li>• Share personal stories and insights to connect with readers</li>
                  <li>• End with a call to action or question to encourage engagement</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
