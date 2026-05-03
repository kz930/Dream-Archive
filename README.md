# Dream Archive / 梦境记录器

A dreamcore mobile-first app for recording dreams, analyzing recurring patterns, sharing dream fragments with a community, and turning dreams into collaborative story branches.

Dream Archive is not a normal diary app. It is a nostalgic dream recorder and living archive where users can save dreams before they fade, understand recurring symbols through soft AI analysis, share selected dreams publicly, and allow other people to continue dreams as branching collaborative fiction.

## Product Vision

Dream Archive turns forgotten dreams into a living archive: part personal dream journal, part AI-powered pattern analyzer, part dreamcore community, and part collaborative fiction world.

The app should feel like opening an old dream recorder: soft blue-purple light, faded cream paper, VHS-style timestamps, dreamy blur, quiet nostalgia, and strange liminal spaces.

## Target Users

- People who often remember dreams and want to record them.
- Fans of dreamcore, nostalgic, liminal, and surreal aesthetics.
- Journalers, creative writers, and collaborative fiction readers.
- Users who want to notice recurring dream symbols, emotions, and themes.
- People who like reading strange, poetic, or surreal dream stories.

## Core Features

### Dream Recording

Users can create dream entries with:

- Dream title
- Dream content
- Optional voice-to-text input
- Date and time
- Mood or emotion tags
- Dream clarity level
- Dream type/category
- Public/private visibility setting
- Option to allow or disable community continuation

Dream clarity levels:

- Fragmented
- Blurry
- Clear
- Vivid
- Movie-like

Example emotion tags:

- Nostalgic
- Strange
- Peaceful
- Anxious
- Romantic
- Lonely
- Scary
- Warm
- Empty
- Confusing
- Surreal

Example dream type tags:

- School dream
- Childhood dream
- Chase dream
- Flying dream
- Ocean dream
- Family dream
- Empty mall dream
- Liminal hallway dream
- Apocalypse dream
- Romance dream
- Monster dream
- Unknown city dream

Quick Record Mode should let users type or speak fragmented memories immediately after waking up:

```txt
school, rain, blue hallway, elevator, someone familiar but unknown, could not find my phone
```

### Personal Dream Archive

Users should be able to:

- View all dreams in a timeline
- Search dreams by keyword
- Filter dreams by emotion, tag, clarity, date, or visibility
- Open dream detail pages
- Edit or delete dreams
- Mark dreams as favorite
- Lock private dreams
- Change visibility between private, friends, and public

The archive should feel like a nostalgic memory catalog with old file cards, dream folders, faded paper texture, VHS timestamps, soft blur, glow, `REC` indicators, and dream IDs such as `DREAM_0426`.

### AI Dream Analysis

For each dream, AI should generate:

- Suggested title
- Short summary
- Main emotions
- Main symbols
- People mentioned
- Places mentioned
- Objects mentioned
- Possible themes
- Suggested tags
- Writing-style version if the user wants to turn the dream into a story

AI interpretation must stay soft and non-diagnostic. The app should use language like:

- “This may suggest...”
- “One possible reading is...”
- “This pattern might reflect...”
- “This does not have a fixed meaning, but...”

Avoid medical, clinical, or deterministic claims.

### Dream Pattern Analysis

Users should be able to see:

- Most common dream symbols
- Most common emotions
- Most common places
- Most common people or character types
- Recurring themes
- Dream frequency by week/month
- Emotional trend over time
- Similar dreams within the user's own archive

Monthly reports should include:

- Number of dreams recorded
- Most common emotions
- Most common symbols
- Most repeated locations
- Favorite or most vivid dream
- Public dream with the most engagement
- AI-generated poetic summary

### Community Feed

Users can share selected dreams with the community.

Community features:

- Browse public dreams
- Like dreams
- Comment on dreams
- Save dreams
- Search community dreams by tag or keyword
- Filter by mood, category, or popularity
- Report inappropriate content
- Follow other dreamers

Each public dream card should display:

- Dream title
- Short preview
- Mood tags
- Dream type tags
- Clarity level
- Like count
- Comment count
- Continuation count
- Whether continuation is allowed

### Dream Continuation / Collaborative Fiction

If a dream owner allows continuation, other users can continue the dream as a story branch.

Users should be able to:

- Continue another user's dream
- View all continuations under the original dream
- Like or comment on continuations
- Create branching story paths
- Choose whether their continuation can also be continued
- View a dream as a story tree

Continuation data should include:

- Parent dream ID
- Parent continuation ID if nested
- Author ID
- Content
- Created time
- Like count
- Comment count
- Visibility

### Dream Similarity Network

AI should compare dreams based on:

- Symbols
- Mood
- Places
- Themes
- Narrative structure
- Tags
- Semantic similarity

The app can show similar dreams from the user's archive, similar public dreams, dream clusters, and a dream constellation network graph.

## App Navigation

The app uses a five-section bottom navigation bar:

```txt
Record | Archive | Community | Constellation | Profile
```

### Record

Fast dream recording page with text input, fragment mode, mood selector, clarity selector, visibility selector, and save action.

### Archive

Personal dream library with timeline, search, filters, dream details, and recurring pattern views.

### Community

Public dream feed with likes, comments, saves, continuations, and tag search.

### Constellation

Dream network visualization for similar dreams, clusters, recurring symbols, and connections between personal and public dreams.

### Profile

User identity, dream streak, monthly reports, privacy settings, saved dreams, public dreams, and continuations.

## Visual Design Direction

The app combines dreamcore, nostalgia, and archive aesthetics.

Overall feeling:

- Soft
- Strange
- Dreamy
- Quiet
- Nostalgic
- Slightly surreal
- Like an old recording device
- Like a private memory archive

Main color palette:

```txt
Deep Night Blue: #1B1B3A
Dream Purple: #7A6FF0
Soft Lavender: #C8BFFF
Old Paper Cream: #F4EEDB
Faded Yellow: #E8D9A8
Dust Gray: #8D8A99
Ink Black: #1E1E24
Mist White: #FAF8F1
```

The app supports two visual modes:

- Blue Dream Mode: dark blue-purple background, soft glowing cards, floating fragments, VHS timestamp, grain, blur.
- Archive Mode: cream paper background, old file cards, typewriter labels, soft shadows, faded photo borders, paper texture.

## Main Screens

- Onboarding Screen
- Home / Record Screen
- Dream Detail Screen
- Archive Screen
- Community Screen
- Continuation Screen
- Constellation Screen
- Profile Screen

## MVP Scope

MVP must have:

- User authentication
- Create dream entry
- Edit/delete dream entry
- Personal archive
- Public/private setting
- Public community feed
- Like dreams
- Comment on dreams
- Allow/disallow continuation
- Add dream continuation
- AI title generation
- AI tag/emotion/symbol extraction
- Basic dream pattern summary

MVP nice to have:

- Voice-to-text dream recording
- Monthly dream report
- Similar dreams
- Dream network graph
- Story transformation
- Push notifications

## Data Models

```ts
type User = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  createdAt: string;
  dreamCount: number;
  followerCount: number;
  followingCount: number;
};

type Dream = {
  id: string;
  authorId: string;
  title: string;
  content: string;
  summary?: string;
  date: string;
  clarity: "fragmented" | "blurry" | "clear" | "vivid" | "movie-like";
  emotions: string[];
  symbols: string[];
  places: string[];
  people: string[];
  themes: string[];
  tags: string[];
  visibility: "private" | "friends" | "public";
  allowContinuation: boolean;
  likeCount: number;
  commentCount: number;
  continuationCount: number;
  isFavorite: boolean;
  embedding?: number[];
  createdAt: string;
  updatedAt: string;
};

type Comment = {
  id: string;
  dreamId: string;
  authorId: string;
  content: string;
  type: "comment" | "interpretation" | "similar-dream";
  createdAt: string;
};

type DreamContinuation = {
  id: string;
  originalDreamId: string;
  parentContinuationId?: string;
  authorId: string;
  title?: string;
  content: string;
  allowContinuation: boolean;
  likeCount: number;
  commentCount: number;
  createdAt: string;
  updatedAt: string;
};

type Like = {
  id: string;
  userId: string;
  targetType: "dream" | "continuation" | "comment";
  targetId: string;
  createdAt: string;
};

type MonthlyDreamReport = {
  id: string;
  userId: string;
  month: string;
  year: number;
  dreamCount: number;
  topEmotions: string[];
  topSymbols: string[];
  topPlaces: string[];
  recurringThemes: string[];
  poeticSummary: string;
  createdAt: string;
};
```

## AI Prompt Requirements

The app should include prompt functions for:

- Analyze Dream
- Turn Dream Into Story
- Generate Monthly Report
- Find Similar Dreams

AI outputs should be structured where appropriate and should clearly avoid diagnosis.

## Community Safety and Privacy

Dreams should be private by default. Users must manually choose to share dreams publicly, can change visibility later, can delete dreams permanently, can disable continuation, and can block or report other users.

Moderation should cover harassment, hate speech, explicit harmful content, spam, and personal information leaks.

Suggested disclaimer:

```txt
Dream analysis is generated for reflection and creative exploration only. It is not a clinical or psychological diagnosis.
```

## Current Implementation

This repository currently contains a React + TypeScript + Vite mobile-first MVP prototype with:

- LocalStorage-backed dream archive
- Dream recording and quick fragment save
- Soft local AI-style metadata extraction
- Archive search and filters
- Public demo feed
- Comments and continuation branches
- Dream constellation visualization
- Profile statistics and report preview

## Development

Install dependencies:

```bash
npm install
```

Run locally:

```bash
npm run dev
```

Build:

```bash
npm run build
```
