# UGC manager

A Claude plugin that finds brands that fit you, finds who to pitch, drafts the pitch in your voice, and sends the ones you approve from your own Gmail. It handles two follow-ups and tracks monthly goals on one private dashboard.

## What to say to Claude

- "Find me 5 brands to pitch"
- "Send my approved pitches"
- "Any brand replies?"
- "How am I doing on my goals?"
- "Run my UGC manager" does all of it

## How it works

1. Claude researches brands and checks shipping, pay and past contact.
2. Pitches appear on your dashboard. Edit, approve or skip each one.
3. You ask Claude to send. Only approved pitches go out, at most 10 a day.
4. If a brand stays quiet, your two approved follow-ups go out after 4 and 10 days. Any reply stops them.

Claude never accepts an offer, rate or contract for you.

## Install

```
/plugin install ugc-manager --marketplace alainabrambleugc-alt/curly-disco
```

## Needs

Gmail, web search and Claude artifacts connected.

## Privacy

This repository is public. Your profile, goals, contacts and pitches live only in your private dashboard. Do not add them here.
