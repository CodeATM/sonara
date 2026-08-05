"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useWorkspaceStore } from "@/components/providers/workspace-store";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CollectionStatus } from "@/components/dashboard/collections/collection-status";
import { getTagStyles } from "@/components/dashboard/library/tweet-card";
import type { CollectionItem } from "@/lib/mock-dashboard-data";
import { 
  ArrowLeft, 
  Play, 
  Pause, 
  Settings, 
  Sparkles, 
  GripVertical, 
  ChevronUp, 
  ChevronDown, 
  X,
  Plus, 
  Save, 
  Clock, 
  Radio, 
  Download,
  HelpCircle,
  FileText,
  Volume2,
  Trash2,
  Bookmark
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";

export default function CollectionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  
  const { 
    tweets, 
    collections, 
    updateCollection, 
    reorderTweets, 
    moveTweetToCollection, 
    generatePodcast,
    isLoading 
  } = useWorkspaceStore();

  // Find current collection
  const collection = useMemo(() => {
    return collections.find((c) => c.id === id);
  }, [collections, id]);

  // Find tweets in this collection
  const collectionTweets = useMemo(() => {
    return tweets.filter((t) => t.collectionId === id);
  }, [tweets, id]);

  // Local state for dragging & sorting
  const [orderedTweets, setOrderedTweets] = useState(collectionTweets);
  
  // Local state for title / description editing
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState("");
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [descInput, setDescInput] = useState("");

  // Local state for Notes autosaving
  const [notes, setNotes] = useState("");
  
  // Custom Audio Player State
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [audioProgress, setAudioProgress] = useState<Record<string, number>>({});
  const [audioPlayback, setAudioPlayback] = useState<Record<string, boolean>>({});

  // Sync ordered tweets state when store tweets or collection tweets list updates
  useEffect(() => {
    setOrderedTweets(collectionTweets);
  }, [collectionTweets]);

  // Sync edit input states when collection loads
  useEffect(() => {
    if (collection) {
      setTitleInput(collection.name);
      setDescInput(collection.description);
      setNotes(collection.notes || "");
    }
  }, [collection]);

  // Simulating custom audio ticks
  useEffect(() => {
    let timer: NodeJS.Timeout;
    const playingId = Object.keys(audioPlayback).find((key) => audioPlayback[key]);
    
    if (playingId) {
      timer = setInterval(() => {
        setAudioProgress((prev) => {
          const current = prev[playingId] || 0;
          const durationParts = (collection?.generationHistory?.find((h) => h.id === playingId)?.duration || "10:00").split(":");
          const totalSeconds = parseInt(durationParts[0], 10) * 60 + parseInt(durationParts[1], 10);
          
          if (current >= totalSeconds) {
            setAudioPlayback((prevPlay) => ({ ...prevPlay, [playingId]: false }));
            return { ...prev, [playingId]: 0 };
          }
          return { ...prev, [playingId]: current + 1 };
        });
      }, 1000);
    }

    return () => clearInterval(timer);
  }, [audioPlayback, collection]);

  if (isLoading) {
    return (
      <PageContainer title="Workspace Curation" description="Syncing settings...">
        <div className="flex flex-col gap-4 py-20 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <span className="text-sm text-muted-foreground font-semibold">Opening Collection Canvas...</span>
        </div>
      </PageContainer>
    );
  }

  if (!collection) {
    return (
      <PageContainer title="Collection Not Found" description="The requested workspace could not be located.">
        <div className="flex flex-col items-center justify-center p-16 border border-dashed border-border text-center bg-card rounded-2xl">
          <Bookmark className="h-10 w-10 text-muted-foreground mb-4" />
          <h3 className="font-bold text-lg text-foreground">Missing Workspace</h3>
          <p className="text-sm text-muted-foreground max-w-sm mt-1 mb-6">
            The collection might have been deleted or archived. Return to collections directory.
          </p>
          <Button asChild className="bg-primary text-primary-foreground font-semibold">
            <Link href="/dashboard/collections">
              Go back to Collections
            </Link>
          </Button>
        </div>
      </PageContainer>
    );
  }

  // Handle renames
  const saveTitleChange = () => {
    if (titleInput.trim() && titleInput.trim() !== collection.name) {
      updateCollection(collection.id, { name: titleInput.trim() });
    }
    setIsEditingTitle(false);
  };

  const saveDescChange = () => {
    if (descInput.trim() !== collection.description) {
      updateCollection(collection.id, { description: descInput.trim() });
    }
    setIsEditingDesc(false);
  };

  // Notes save helper
  const handleNotesChange = (val: string) => {
    setNotes(val);
    updateCollection(collection.id, { notes: val });
  };

  // Status Change Selector
  const handleStatusChange = (val: CollectionItem["status"]) => {
    updateCollection(collection.id, { status: val });
  };

  // Setting Selectors
  const handleSettingChange = (key: string, val: string) => {
    const currentSettings = collection.podcastSettings || {
      voice: "Serena - Natural",
      music: "None",
      duration: "10-15 mins",
      language: "English",
      style: "Conversational",
    };

    updateCollection(collection.id, {
      podcastSettings: {
        ...currentSettings,
        [key]: val,
      }
    });
  };

  // HTML5 Drag-and-Drop
  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData("text/plain", index.toString());
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const sourceIndexStr = e.dataTransfer.getData("text/plain");
    if (!sourceIndexStr) return;
    const sourceIndex = parseInt(sourceIndexStr, 10);
    if (sourceIndex === targetIndex) return;

    const list = [...orderedTweets];
    const [removed] = list.splice(sourceIndex, 1);
    list.splice(targetIndex, 0, removed);

    setOrderedTweets(list);
    reorderTweets(collection.id, list.map((t) => t.id));
  };

  // Keyboard accessibility sorting
  const moveItem = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= orderedTweets.length) return;
    const list = [...orderedTweets];
    const [removed] = list.splice(fromIndex, 1);
    list.splice(toIndex, 0, removed);
    setOrderedTweets(list);
    reorderTweets(collection.id, list.map((t) => t.id));
  };

  // Quick script regeneration helper
  const handleRegenerateScript = () => {
    const topicsStr = Array.from(new Set(collectionTweets.flatMap((t) => t.tags))).join(", ");
    const dynamicOutline = `### Section 1: Introduction\n- Brief overview of curated insights.\n- Focusing on key themes: ${topicsStr || "general insights"}.\n\n### Section 2: Core Analysis\n${collectionTweets.map((t, idx) => `- Point ${idx + 1}: Discussing @${t.handle}'s thesis on "${t.content.slice(0, 40)}..."`).join("\n")}\n\n### Section 3: Summary & Synthesis\n- Bringing together all perspectives.\n- Key action takeaways for creators.`;
    
    updateCollection(collection.id, {
      scriptOutline: dynamicOutline,
      aiSummary: `Automatically compiled synthesis of ${collectionTweets.length} tweets. Emphasizes modern principles related to: ${topicsStr || "general tech themes"}.`,
    });
    alert("AI Synthesis Updated: Script outline regenerated from workspace tweets.");
  };

  // Formatting audio seconds (e.g. 125 -> "2:05")
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins}:${remaining.toString().padStart(2, "0")}`;
  };

  // Play audio toggler
  const togglePlayAudio = (historyId: string) => {
    setAudioPlayback((prev) => {
      const currentlyPlaying = prev[historyId];
      // Pause everything else
      const nextPlayState: Record<string, boolean> = {};
      Object.keys(prev).forEach((key) => {
        nextPlayState[key] = false;
      });
      nextPlayState[historyId] = !currentlyPlaying;
      return nextPlayState;
    });
  };

  return (
    <PageContainer
      title=""
      description=""
      action={
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" className="h-9 text-xs rounded-lg border-border cursor-pointer">
            <Link href="/dashboard/collections" className="gap-2 font-semibold">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Link>
          </Button>
          <Button 
            onClick={() => generatePodcast(collection.id)}
            disabled={collection.status === "generating" || collectionTweets.length === 0}
            className="h-9 text-xs rounded-lg bg-primary text-primary-foreground font-semibold px-4 cursor-pointer gap-1.5 shadow-sm shadow-primary/20 hover:bg-primary/95 active:scale-98 disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5 animate-pulse" />
            {collection.status === "generating" ? "Synthesizing..." : "Generate Podcast"}
          </Button>
        </div>
      }
    >
      <div className="space-y-8">
        
        {/* Workspace Title & Layout Header */}
        <div className="bg-card rounded-xl border border-border/20 p-6 flex flex-col md:flex-row md:items-start justify-between gap-6 shadow-xs">
          
          <div className="space-y-3 flex-1 min-w-0">
            {/* Title Editing In-Place */}
            {isEditingTitle ? (
              <div className="flex items-center gap-2 max-w-xl">
                <Input
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  onBlur={saveTitleChange}
                  onKeyDown={(e) => e.key === "Enter" && saveTitleChange()}
                  className="text-lg font-bold h-9"
                  autoFocus
                />
                <Button size="sm" onClick={saveTitleChange} className="h-9 text-xs bg-primary">
                  <Save className="h-3.5 w-3.5" />
                </Button>
              </div>
            ) : (
              <h2 
                onClick={() => setIsEditingTitle(true)}
                className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground cursor-pointer hover:bg-secondary/20 hover:border-b hover:border-dotted hover:border-primary/50 pr-4 inline-block rounded transition-colors"
                title="Click to edit name"
              >
                {collection.name}
              </h2>
            )}

            {/* Description Editing In-Place */}
            {isEditingDesc ? (
              <div className="flex items-center gap-2 max-w-2xl">
                <Input
                  value={descInput}
                  onChange={(e) => setDescInput(e.target.value)}
                  onBlur={saveDescChange}
                  onKeyDown={(e) => e.key === "Enter" && saveDescChange()}
                  className="text-xs h-8"
                  autoFocus
                />
                <Button size="sm" variant="outline" onClick={saveDescChange} className="h-8 text-xs">
                  <Save className="h-3.5 w-3.5" />
                </Button>
              </div>
            ) : (
              <p 
                onClick={() => setIsEditingDesc(true)}
                className="text-xs sm:text-sm text-muted-foreground hover:bg-secondary/20 hover:rounded px-1.5 cursor-pointer max-w-3xl leading-relaxed"
                title="Click to edit description"
              >
                {collection.description || "Add collection details..."}
              </p>
            )}

            {/* Tags for collection */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {collection.tags && collection.tags.map((tag) => (
                <Badge 
                  key={tag} 
                  variant="outline" 
                  className={`text-[9.5px] font-semibold tracking-wider px-2.5 py-0.5 border rounded-md uppercase ${getTagStyles(tag)}`}
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          {/* Right Status / Timeline controls */}
          <div className="flex flex-row md:flex-col items-start md:items-end gap-3 shrink-0">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              WORKSPACE STATUS
            </span>
            <div className="flex items-center gap-2">
              <CollectionStatus status={collection.status} />
              
              <Select 
                value={collection.status} 
                onValueChange={(val) => handleStatusChange(val as CollectionItem["status"])}
              >
                <SelectTrigger className="h-7 w-28 text-[10px] font-semibold border-border bg-card">
                  <SelectValue placeholder="Update Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="planning" className="text-xs">Planning</SelectItem>
                  <SelectItem value="ready" className="text-xs">Ready</SelectItem>
                  <SelectItem value="generating" className="text-xs">Generating</SelectItem>
                  <SelectItem value="published" className="text-xs">Published</SelectItem>
                  <SelectItem value="archived" className="text-xs">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <span className="text-[10px] text-muted-foreground/80 font-medium">
              Last compiled: {collection.updatedAt}
            </span>
          </div>

        </div>

        {/* Curation Workspace split screen */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column (lg:col-span-7) - Drag and Drop Tweets */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-foreground tracking-wide uppercase">
                  Curated Episode Inputs
                </h3>
                <p className="text-xs text-muted-foreground">
                  Rearrange tweets in sequential delivery order. Drag rows or use arrow buttons.
                </p>
              </div>
              <Badge variant="outline" className="text-xs font-semibold px-2 py-0.5 border-border">
                {orderedTweets.length} Insights Linked
              </Badge>
            </div>

            {/* List of tweets */}
            {orderedTweets.length === 0 ? (
              <div className="flex flex-col items-center justify-center border border-dashed border-border/50 rounded-2xl p-16 text-center bg-card">
                <Bookmark className="h-8 w-8 text-muted-foreground mb-3" />
                <h4 className="font-bold text-sm text-foreground">Workspace Empty</h4>
                <p className="text-xs text-muted-foreground max-w-xs mt-1 mb-6">
                  No tweets have been assigned to this collection workspace yet.
                </p>
                <Button asChild variant="outline" className="text-xs h-9 font-semibold">
                  <Link href="/dashboard/library">
                    Go to Tweet Library
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-1">
                {orderedTweets.map((tweet, index) => {
                  const initials = tweet.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
                  return (
                    <div
                      key={tweet.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, index)}
                      className="flex items-center gap-3.5 border-b border-border/10 dark:border-white/[0.01] last:border-0 py-3 px-2 transition-all hover:bg-secondary/25 dark:hover:bg-neutral-900/10 hover:rounded-lg group/row"
                    >
                      {/* Drag Handle and manual sort arrows */}
                      <div className="flex flex-col items-center gap-0.5 shrink-0 text-muted-foreground/45 group-hover/row:text-muted-foreground/85 transition-colors">
                        <button 
                          onClick={() => moveItem(index, index - 1)}
                          disabled={index === 0}
                          className="p-0.5 hover:bg-secondary rounded disabled:opacity-20 cursor-pointer"
                          aria-label="Move Up"
                        >
                          <ChevronUp className="h-3.5 w-3.5" />
                        </button>
                        <GripVertical className="h-4.5 w-4.5 cursor-grab active:cursor-grabbing text-muted-foreground/40 shrink-0" />
                        <button 
                          onClick={() => moveItem(index, index + 1)}
                          disabled={index === orderedTweets.length - 1}
                          className="p-0.5 hover:bg-secondary rounded disabled:opacity-20 cursor-pointer"
                          aria-label="Move Down"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Tweet Content */}
                      <div className="flex-1 min-w-0 space-y-1.5 pl-1">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6 border border-border/10 shrink-0">
                            {tweet.avatarUrl && (
                              <AvatarImage src={tweet.avatarUrl} alt={tweet.name} className="object-cover" />
                            )}
                            <AvatarFallback className="text-[8px] bg-secondary">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-bold text-[11px] text-foreground truncate">
                            {tweet.name}
                          </span>
                          <span className="text-[10px] text-muted-foreground truncate">
                            @{tweet.handle}
                          </span>
                          <span className="text-[9.5px] text-muted-foreground/80 ml-auto whitespace-nowrap">
                            {tweet.timeAgo}
                          </span>
                        </div>
                        
                        <p className="text-[11.5px] text-foreground/90 font-normal leading-relaxed line-clamp-2">
                          {tweet.content}
                        </p>

                        {/* Tweet tags list inside workspace list */}
                        {tweet.tags && tweet.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {tweet.tags.map((t) => (
                              <Badge key={t} variant="outline" className={`text-[8.5px] font-medium px-1 border-0 py-0.2 select-none capitalize ${getTagStyles(t)}`}>
                                #{t.toLowerCase()}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Remove from Collection button */}
                      <button
                        onClick={() => moveTweetToCollection(tweet.id, null)}
                        className="p-1 rounded-md text-muted-foreground/45 hover:text-destructive hover:bg-destructive/5 shrink-0 opacity-0 group-hover/row:opacity-100 transition-all cursor-pointer"
                        title="Remove from Collection"
                      >
                        <X className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column (lg:col-span-5) - Workspace Tabs Panel */}
          <div className="lg:col-span-5 bg-card border border-border/25 rounded-xl shadow-xs overflow-hidden">
            <Tabs defaultValue="settings" className="w-full">
              
              <TabsList className="grid grid-cols-4 w-full bg-secondary/30 rounded-none border-b border-border/20 p-1">
                <TabsTrigger value="settings" className="text-[10.5px] font-bold py-1.5">Settings</TabsTrigger>
                <TabsTrigger value="notes" className="text-[10.5px] font-bold py-1.5">Notes</TabsTrigger>
                <TabsTrigger value="script" className="text-[10.5px] font-bold py-1.5">Script</TabsTrigger>
                <TabsTrigger value="audio" className="text-[10.5px] font-bold py-1.5 flex items-center gap-1">
                  Audio
                  {collection.status === "generating" && (
                    <span className="h-1.5 w-1.5 rounded-full bg-primary animate-ping shrink-0" />
                  )}
                </TabsTrigger>
              </TabsList>

              {/* Tab 1: Podcast Settings */}
              <TabsContent value="settings" className="p-5 space-y-4 focus-visible:outline-none">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-foreground uppercase tracking-wide">Audio Production Engine</h4>
                  <p className="text-[11px] text-muted-foreground leading-normal">
                    Customize voice profiles, music, and length parameters for speech synthesis.
                  </p>
                </div>
                
                <div className="space-y-4 pt-2">
                  {/* Voice Selector */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-muted-foreground">Voice Cast Actor</Label>
                    <Select 
                      value={collection.podcastSettings?.voice || "Serena - Natural & Warm"}
                      onValueChange={(val) => handleSettingChange("voice", val)}
                    >
                      <SelectTrigger className="w-full h-10 border-border bg-card text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Serena - Natural & Warm" className="text-xs">Serena - Natural & Warm (US)</SelectItem>
                        <SelectItem value="Marcus - Corporate & Clear" className="text-xs">Marcus - Corporate & Clear (UK)</SelectItem>
                        <SelectItem value="Emma - Casual & Friendly" className="text-xs">Emma - Casual & Friendly (US)</SelectItem>
                        <SelectItem value="Oliver - Narrative & Deep" className="text-xs">Oliver - Narrative & Deep (UK)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Background Music Selector */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-muted-foreground">Background Soundtrack</Label>
                    <Select 
                      value={collection.podcastSettings?.music || "None"}
                      onValueChange={(val) => handleSettingChange("music", val)}
                    >
                      <SelectTrigger className="w-full h-10 border-border bg-card text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="None" className="text-xs">None (Speech Only)</SelectItem>
                        <SelectItem value="Lo-Fi Beats (Subdued)" className="text-xs">Lo-Fi Beats (Subdued)</SelectItem>
                        <SelectItem value="Chill Synthwave" className="text-xs">Chill Synthwave</SelectItem>
                        <SelectItem value="Ambient Electronic (Inspirational)" className="text-xs">Ambient Electronic</SelectItem>
                        <SelectItem value="Upbeat Acoustic" className="text-xs">Upbeat Acoustic</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Duration Selector */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-muted-foreground">Duration Limit</Label>
                      <Select 
                        value={collection.podcastSettings?.duration || "10-15 mins"}
                        onValueChange={(val) => handleSettingChange("duration", val)}
                      >
                        <SelectTrigger className="w-full h-10 border-border bg-card text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="5-10 mins" className="text-xs">5-10 minutes</SelectItem>
                          <SelectItem value="10-15 mins" className="text-xs">10-15 minutes</SelectItem>
                          <SelectItem value="15-20 mins" className="text-xs">15-20 minutes</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-muted-foreground">Target Language</Label>
                      <Select 
                        value={collection.podcastSettings?.language || "English"}
                        onValueChange={(val) => handleSettingChange("language", val)}
                      >
                        <SelectTrigger className="w-full h-10 border-border bg-card text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="English" className="text-xs">English (US)</SelectItem>
                          <SelectItem value="Spanish" className="text-xs">Spanish</SelectItem>
                          <SelectItem value="French" className="text-xs">French</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Narration Style */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-muted-foreground">Audio Narration Style</Label>
                    <Select 
                      value={collection.podcastSettings?.style || "Conversational"}
                      onValueChange={(val) => handleSettingChange("style", val)}
                    >
                      <SelectTrigger className="w-full h-10 border-border bg-card text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Conversational" className="text-xs">Conversational & Philosophical</SelectItem>
                        <SelectItem value="Professional Narrative" className="text-xs">Professional Narrative</SelectItem>
                        <SelectItem value="Casual Interview/Dialogue" className="text-xs">Casual Dialogue</SelectItem>
                        <SelectItem value="Educational & Detailed" className="text-xs">Detailed & Informational</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                </div>
              </TabsContent>

              {/* Tab 2: Curation Notes Editor */}
              <TabsContent value="notes" className="p-5 space-y-4 focus-visible:outline-none">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-foreground uppercase tracking-wide">Curation Notebook</h4>
                    <p className="text-[11px] text-muted-foreground leading-normal">
                      Scribble structural directives. Saved dynamically to workspace state.
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-[9px] bg-secondary/50 border-0 flex items-center gap-1 font-semibold text-muted-foreground rounded">
                    <Clock className="h-2.5 w-2.5" />
                    Autosaved
                  </Badge>
                </div>

                <div className="pt-2">
                  <Textarea
                    value={notes}
                    onChange={(e) => handleNotesChange(e.target.value)}
                    placeholder="Enter episode notes, talking points, structure details, or outline requests here..."
                    className="min-h-[220px] text-xs font-sans leading-relaxed border-border/80 resize-none bg-background/50 focus-visible:bg-background"
                  />
                </div>
              </TabsContent>

              {/* Tab 3: AI Script Synthesis */}
              <TabsContent value="script" className="p-5 space-y-4 focus-visible:outline-none">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-foreground uppercase tracking-wide">AI Script & Outline</h4>
                    <p className="text-[11px] text-muted-foreground leading-normal">
                      Synthesized transcript outline derived from your curated inputs.
                    </p>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={handleRegenerateScript}
                    disabled={collectionTweets.length === 0}
                    className="h-8 text-[10px] font-semibold border-border cursor-pointer"
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Regenerate
                  </Button>
                </div>

                <div className="space-y-3.5 pt-2 max-h-[240px] overflow-y-auto pr-1">
                  
                  {/* AI Summary Box */}
                  <div className="bg-primary/5 dark:bg-primary/10 rounded-xl p-3.5 border border-primary/10 space-y-1.5 shadow-2xs">
                    <span className="text-[9px] font-bold text-primary tracking-wider uppercase flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      Executive Summary
                    </span>
                    <p className="text-xs text-foreground/90 leading-relaxed font-normal">
                      {collection.aiSummary || "Add tweets to this collection and click 'Regenerate' to compile an AI synthesis."}
                    </p>
                  </div>

                  {/* Outline markdown block */}
                  <div className="border border-border/40 rounded-xl p-4 bg-background/30 space-y-2">
                    <span className="text-[9px] font-bold text-muted-foreground tracking-wider uppercase flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      Script Roadmap
                    </span>
                    <div className="text-[11.5px] text-foreground font-sans leading-relaxed whitespace-pre-wrap break-words prose-xs">
                      {collection.scriptOutline || "No script outline available. Curate tweets to begin."}
                    </div>
                  </div>

                </div>
              </TabsContent>

              {/* Tab 4: Generated Audio drafts */}
              <TabsContent value="audio" className="p-5 space-y-4 focus-visible:outline-none">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-foreground uppercase tracking-wide">Audio Draft Library</h4>
                  <p className="text-[11px] text-muted-foreground leading-normal">
                    Audition generated audio files. Download or publish directly.
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  {/* Active generating item loader skeleton */}
                  {collection.status === "generating" && (
                    <div className="border border-primary/20 bg-primary/5 rounded-xl p-4 flex flex-col gap-2.5 animate-pulse shadow-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Radio className="h-4 w-4 text-primary animate-spin" />
                          <span className="text-xs font-bold text-primary">Synthesizing Audio Draft...</span>
                        </div>
                        <span className="text-[10px] text-primary/80 font-medium">AI Synthesis Active</span>
                      </div>
                      <div className="h-1.5 w-full bg-secondary/80 rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full animate-infinite-scroll" style={{ width: "40%" }} />
                      </div>
                      <span className="text-[9.5px] text-muted-foreground text-center font-medium">
                        Mixing vocals, background scores, and pacing filters...
                      </span>
                    </div>
                  )}

                  {/* Empty audio list placeholder */}
                  {(!collection.generationHistory || collection.generationHistory.length === 0) && collection.status !== "generating" ? (
                    <div className="flex flex-col items-center justify-center p-8 border border-dashed border-border/40 text-center bg-background/20 rounded-xl">
                      <Volume2 className="h-7 w-7 text-muted-foreground/60 mb-2" />
                      <h5 className="font-bold text-xs text-foreground">No Audios Generated</h5>
                      <p className="text-[10.5px] text-muted-foreground max-w-[200px] mt-0.5 leading-relaxed">
                        Curation details are set. Trigger &apos;Generate Podcast&apos; above to compile speech draft.
                      </p>
                    </div>
                  ) : (
                    /* Actual generated audio rows */
                    <div className="space-y-1 max-h-[250px] overflow-y-auto pr-1">
                      {collection.generationHistory?.map((item) => {
                        const isPlaying = !!audioPlayback[item.id];
                        const currentProgress = audioProgress[item.id] || 0;
                        
                        const durationParts = item.duration.split(":");
                        const totalSeconds = parseInt(durationParts[0], 10) * 60 + parseInt(durationParts[1], 10);
                        const progressPercentage = (currentProgress / totalSeconds) * 100;

                        return (
                          <div 
                            key={item.id} 
                            className="py-4 border-b border-border/10 dark:border-white/[0.01] last:border-0 space-y-2.5 transition-all"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                {/* Play/Pause Trigger */}
                                <button
                                  onClick={() => togglePlayAudio(item.id)}
                                  className="h-8 w-8 rounded-full bg-primary/10 hover:bg-primary/20 text-primary flex items-center justify-center cursor-pointer transition-colors shrink-0"
                                >
                                  {isPlaying ? (
                                    <Pause className="h-3.5 w-3.5 fill-current" />
                                  ) : (
                                    <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                                  )}
                                </button>
                                <div className="min-w-0">
                                  <h5 className="font-semibold text-xs text-foreground truncate leading-normal" title={item.filename}>
                                    {item.filename}
                                  </h5>
                                  <span className="text-[9.5px] text-muted-foreground/60 font-medium">
                                    {new Date(item.date).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-[9.5px] font-bold text-muted-foreground/80 bg-secondary/80 dark:bg-neutral-800/80 border border-border/10 px-1.5 py-0.5 rounded select-none">
                                  {item.duration}
                                </span>
                                <button 
                                  className="p-1 rounded-md hover:bg-secondary text-neutral-450 hover:text-foreground cursor-pointer transition-colors"
                                  title="Download Draft"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Working Timeline Player Slider Widget (Reveals only when playing/synthesizing) */}
                            {item.status === "generating" ? (
                              <div className="flex items-center gap-2 pl-11 animate-in fade-in duration-200">
                                <div className="h-1 w-full bg-secondary rounded-full overflow-hidden animate-pulse">
                                  <div className="h-full bg-primary" style={{ width: "30%" }} />
                                </div>
                                <span className="text-[9px] text-primary font-bold shrink-0">Compiling</span>
                              </div>
                            ) : (
                              isPlaying && (
                                <div className="flex items-center gap-2.5 pl-11 pt-1 pr-1.5 animate-in fade-in slide-in-from-top-1 duration-200">
                                  <div className="relative h-1 w-full bg-secondary rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-primary transition-all duration-300"
                                      style={{ width: `${progressPercentage}%` }}
                                    />
                                  </div>
                                  <span className="text-[9px] font-bold text-muted-foreground/80 tabular-nums shrink-0 select-none">
                                    {formatTime(currentProgress)}
                                  </span>
                                </div>
                              )
                            )}

                          </div>
                        );
                      })}
                    </div>
                  )}

                </div>
              </TabsContent>

            </Tabs>
          </div>

        </div>

      </div>
    </PageContainer>
  );
}
