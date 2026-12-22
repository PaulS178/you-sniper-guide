// English channel autoposting (same 60 posts as the Russian channel, translated).
// Separate from planposts.ts: its own channel (CONTENT_CHANNEL_EN_ID), its own state (plan-en-state.json)
// and its own pictures guide_en_N.png. Bot links carry the ch_en tag so /sources shows where people came from.
// Owner command: /planen (go / stop / test / now / N).

import fs from "node:fs";
import path from "node:path";
import { FIXED_COST_SOL, RENT_PART_SOL } from "./protect.js";
import { rentInSim } from "./rent.js";

const STATE = path.join(process.env.DATA_DIR || process.cwd(), "plan-en-state.json");
const BOT = "https://t.me/you_sniper_bot?start=ch_en";
const RISK = "Not financial advice. Memecoins are risky, you can lose your whole amount.";
const MSK = 3 * 3600_000;
// Posting time: 12:00 UTC = 13:00 Lagos, 17:30 India, 20:00 Manila (15:00 Moscow)
const SEND_HOUR_UTC = Number(process.env.PLAN_EN_HOUR_UTC ?? 12);
const SEND_MIN = 0;

// Fee is taken from FEE_PERCENT (same as the bot), so the posts always show the real fee
const feeNum = () => {
  const n = Number(process.env.FEE_PERCENT ?? 1);
  return Number.isFinite(n) && n >= 0 ? n : 1;
};
const fee = () => `${feeNum()}%`;
const promo = () => ""; // комиссия показывается как есть, без «акций»
const round1 = (n: number) => (Math.round(n * 10) / 10).toString();
// Approximate round-trip costs: fixed network fees + bot fee on buy and on sell (same numbers as the bot).
// When the deposit is returned to everyone (/rent all), it isn't counted as a cost.
const rentBack = () => rentInSim();
const netSol = () => FIXED_COST_SOL - (rentBack() ? RENT_PART_SOL : 0);
const costPct = (amountSol: number) => (netSol() / amountSol) * 100 + 2 * feeNum();
const pct = (x: number) => (x < 10 ? round1(x) : String(Math.round(x)));
const solTxt = (x: number) => x.toFixed(4).replace(/0+$/, "");

const end = (cta = "") => `\n\n${cta}${BOT}\n\n${RISK}`;

export const PLAN_EN: { title: string; sub: string; text: () => string }[] = [
  {
    title: "Welcome",
    sub: "What this bot does",
    text: () =>
      "Hi! 👋 This is the channel of @you_sniper_bot.\n\n" +
      "Memecoins are new coins whose price can jump or crash within minutes. Thousands appear every day. Impossible to track by hand.\n\n" +
      "Our bot:\n" +
      "• watches new coins and messages you when a coin \"wakes up\": people start actively buying it;\n" +
      "• shows what happened to similar coins before;\n" +
      "• never buys anything by itself. Whether to buy is always your decision.\n\n" +
      "Nervous about starting with real money? There's a practice mode: trade with virtual money and see what happens." +
      end("Try it: "),
  },
  {
    title: "How to read a signal",
    sub: "Four lines that matter",
    text: () =>
      "Every coin message from the bot has four important lines.\n\n" +
      "1. Price over 5 minutes. How much the coin went up. A very sharp jump often means you're already late.\n" +
      "2. Buys vs sells. Clearly more buys = real interest. About equal = weak move.\n" +
      "3. Coin size. The smaller it is, the harder it can fall.\n" +
      "4. Similar coins. How similar coins ended up over the last two weeks. That's the past, not a promise.\n\n" +
      "A message is a reason to take a look, not an order to buy." +
      end(),
  },
  {
    title: "Practice mode",
    sub: "Learn with virtual money",
    text: () =>
      "Want to learn but scared to risk real money? 🎮\n\n" +
      "Under every bot message there's a \"Practice\" button. Tap it and you \"buy\" the coin with virtual money. You get 10 virtual SOL, real prices, and fees counted just like in real life. The bot \"sells\" by itself if the price goes the wrong way or hits your target.\n\n" +
      "• /sim: your practice trades\n" +
      "• /simstats: results\n" +
      "• /simreset: start over\n\n" +
      "Practice is simpler than real life, and real results may differ." +
      end("Try it: "),
  },
  {
    title: "Hidden costs",
    sub: "Why +10% on the chart isn't +10% for you",
    text: () =>
      "Why is \"+10%\" on the chart not always \"+10%\" in your wallet? 🤔\n\n" +
      `Every buy and sell has small payments: the bot fee of ${fee()}${promo()}, the network fee, and a small deposit to open a spot for the coin in your wallet. The smaller the amount, the bigger the share they take.\n\n` +
      "That's why the bot warns you in advance if costs are too high for your amount. And /mystats shows your trading result after all costs.\n\n" +
      "We show this openly. Better to know upfront." +
      end(),
  },
  {
    title: "Protection from big losses",
    sub: "Daily limit and trailing stop",
    text: () =>
      "Two settings that help you not lose too much. 🛡\n\n" +
      "• Daily loss limit (/dayloss 0.2). If you lose this amount in a day, the bot stops accepting buys until tomorrow. Protection from \"just one more to win it back\".\n" +
      "• Trailing stop (/trail 15). The price went up and then dropped 15% from the top, the bot sells and locks in what's left.\n\n" +
      "All your settings in one message: /settings.\n\n" +
      "Protection lowers risk but doesn't remove it: the price can crash faster than the bot can sell." +
      end(),
  },
  {
    title: "What happened to similar coins",
    sub: "History under every signal",
    text: () =>
      "Under every message the bot shows how coins similar to this one ended up over the last two weeks: how many were cheaper an hour later, how many crashed, how many grew a lot.\n\n" +
      "Why? So you decide with context, not blindly.\n\n" +
      "This is the past, not a forecast." +
      end(),
  },
  {
    title: "Week one recap",
    sub: "What do you miss in the bot?",
    text: () =>
      "First week done! What we covered: practice mode, counting every cost, the daily limit and the similar-coins history.\n\n" +
      "Question for you: what's missing in the bot? Write one sentence in the comments, we read everything." +
      end("Try the bot: "),
  },
  {
    title: "Beginner's dictionary",
    sub: "Five words you'll see in the bot",
    text: () =>
      "Five words you'll meet in the bot. 📖\n\n" +
      "• SOL: the main coin of the Solana network. All amounts are in SOL.\n" +
      "• Market cap: price of one coin × number of coins. Shows how big a coin is.\n" +
      "• Liquidity: how much money stands behind a coin. The less there is, the harder it is to sell without losing.\n" +
      "• Slippage: the difference between the price you saw and the price your trade actually got.\n" +
      "• Take-profit and stop-loss: your targets. when to sell in profit and when to sell to stop losing more." +
      end("Try the bot: "),
  },
  {
    title: "Myth: the bot knows what will pump",
    sub: "Nobody knows",
    text: () =>
      "A common question: \"Does the bot know which coin will go up?\" ❌\n\n" +
      "No. Nobody knows. The bot notices that a coin has started moving: price rising, people buying. After that it can go up. Or down. That's true for almost every memecoin story.\n\n" +
      "That's why we don't say \"buy signal\". We say \"activity\" and show the numbers so you decide yourself." +
      end("Try it risk-free in practice mode: "),
  },
  {
    title: "Slippage",
    sub: "Why the price changed while you tapped",
    text: () =>
      "You tapped \"Buy\" at 1.00, but the trade went through at 1.04. What happened? 🤔\n\n" +
      "While you were tapping, the price moved. With new coins this happens a lot: the market is small, so every buy moves the price. That difference is called slippage.\n\n" +
      "What to do: don't buy for an amount too big for the coin, and check the coin size in the bot message. Right before buying, the bot re-checks the price and cancels the trade if it got worse." +
      end(),
  },
  {
    title: "Take-profit and stop-loss",
    sub: "Set them before you buy",
    text: () =>
      "Two numbers worth setting before you buy. 🎯\n\n" +
      "• Take-profit (/tp 30): sell when the price is up 30%.\n" +
      "• Stop-loss (/sl 15): sell if the price drops 15%, so you don't lose more.\n\n" +
      "They work on their own while you're busy. For each position you can adjust them in /positions with ±10% buttons.\n\n" +
      "Best to test how it works in practice mode (/sim) first.\n\n" +
      "The price can drop faster than the bot can sell, so protection isn't absolute." +
      end(),
  },
  {
    title: "Trap protection",
    sub: "Coins you can buy but can't sell",
    text: () =>
      "Some coins are traps: you can buy, but you can't sell, or only with a huge loss. 🪤\n\n" +
      "Before sending a message, the bot tries to check whether the coin can be sold and how much you'd lose selling it. If the loss is too big, you won't see that coin. And when you tap \"Buy\", the bot checks again.\n\n" +
      "This lowers the risk but doesn't remove it. New coins can behave unpredictably, and checks only cover simple cases." +
      end(),
  },
  {
    title: "How much to put in",
    sub: "The main rule",
    text: () =>
      "The main rule: only use money you're fine losing completely. 💡\n\n" +
      "Memecoins are high risk. Even with careful settings, some trades will lose. So:\n" +
      "• start with practice mode;\n" +
      "• then use a small amount (/amount) and check results in /mystats;\n" +
      "• turn on the daily loss limit (/dayloss).\n\n" +
      "Money you need for living never belongs here." +
      end(),
  },
  {
    title: "Week two recap",
    sub: "Two weeks together",
    text: () =>
      "Two weeks together! 🙌\n\n" +
      "Haven't tried yet? Start with practice mode: tap \"Practice\" under any bot message. Already trading? Check /mystats, that's your result after all costs.\n\n" +
      "Question: which bot feature do you need most? Tell us in the comments, we read everything." +
      end(),
  },
  {
    title: "The coin chart",
    sub: "What to look at",
    text: () =>
      "There's a \"📈 Chart\" button under every bot message. 📈\n\n" +
      "Tap it to see how the price moved since the coin appeared. What to notice:\n" +
      "• a sharp spike and then a drop: the coin has already been pumped;\n" +
      "• steady growth with small pullbacks: interest holds longer;\n" +
      "• a flat line: almost nobody is buying.\n\n" +
      "A chart is the past. It helps you look, it doesn't predict." +
      end(),
  },
  {
    title: "Beginner mistakes",
    sub: "Three that almost everyone makes",
    text: () =>
      "Three mistakes almost everyone makes. ⚠️\n\n" +
      "1. Buying after the coin already went up several times and catching only the fall.\n" +
      "2. No stop-loss, hoping it will \"come back\".\n" +
      "3. Putting in too much at once and getting upset when the coin drops.\n\n" +
      "To avoid them: practice with virtual money first, then use small amounts." +
      end(),
  },
  {
    title: "Reading your practice results",
    sub: "What to look at in /simstats",
    text: () =>
      "You've practiced a bit and opened /simstats. What to look at? 🎮\n\n" +
      "• Result after all costs. The main number: it includes fees and slippage.\n" +
      "• How many trades are in profit. One lucky trade proves nothing, you need at least 10–20.\n" +
      "• How big the losses are on losing trades.\n\n" +
      "There's a weekly practice leaderboard: /simtop. No names, just short codes.\n\n" +
      "This is practice: real results may differ." +
      end(),
  },
  {
    title: "Wallet and key",
    sub: "Your own wallet in the bot",
    text: () =>
      "The bot creates a personal wallet for every user. 🔑\n\n" +
      "See your address with /wallet. You top it up yourself. /export sends you the private key. You need it to open the same wallet in Phantom or another app. The message with the key deletes itself after a minute.\n\n" +
      "Rules: never show the key to anyone, don't keep it in chats, and don't put more in the wallet than you're ready to lose." +
      end(),
  },
  {
    title: "What is coin \"migration\"",
    sub: "Moving from pump.fun to an exchange",
    text: () =>
      "On pump.fun, new coins are first sold in a special way. When the market cap reaches a certain level, the coin \"moves\" to a regular exchange. That's called migration. 🚀\n\n" +
      "Many think a pump always follows. Not true: some coins drop after it because the hype is already over.\n\n" +
      "We don't build rules on it and don't promise anything. Just know the word." +
      end(),
  },
  {
    title: "Quiz of the day",
    sub: "Test yourself",
    text: () =>
      "Test yourself. 🧠\n\n" +
      "You bought a coin for 0.01 SOL and sold it right away at the same price. What happens to your amount?\n\n" +
      "a) stays 0.01\n" +
      "b) becomes a bit less\n" +
      "c) becomes a bit more\n\n" +
      "Answer: b. Costs take a part on every buy and sell, and on small amounts they're most noticeable. That's why the bot warns about costs in advance." +
      end("Want to see for yourself? Practice mode: "),
  },
  {
    title: "Week three recap",
    sub: "What we covered",
    text: () =>
      "Three weeks done. 📅\n\n" +
      "So far we covered: what each line of a bot message means, why costs grow on small amounts, how protection and practice mode work.\n\n" +
      "Tell us what was most useful and what you want to read next." +
      end(),
  },
  {
    title: "Referral link",
    sub: "Share the bot with friends",
    text: () =>
      "If the bot is useful to you, share it with friends. 🤝\n\n" +
      "/ref gives you your personal link. When someone joins with it, you get 20% of the bot fee from their trades. Their fee stays the same, it doesn't go up for them.\n\n" +
      "Invite people who are really into the topic, and always warn them about the risks." +
      end(),
  },
  {
    title: "Your stats",
    sub: "/mystats",
    text: () =>
      "/mystats shows the results of your real trades for 7 days. 📊\n\n" +
      "You'll see how many trades closed, how many were in profit, how they closed (target, stop or manually) and the total after costs. If the weekly report is on, the bot sends this summary itself.\n\n" +
      "Look at the numbers calmly: one week says nothing about the future." +
      end(),
  },
  {
    title: "Fear of missing out",
    sub: "When everyone is talking about a coin",
    text: () =>
      "A coin is up 80% in five minutes and everyone is talking about it. You want to buy right now. 😬\n\n" +
      "That's a normal reaction. And it's the main reason people lose: by the time everyone talks about a coin, the biggest move is often over.\n\n" +
      "What helps: an amount decided in advance, a stop-loss and a daily limit (/dayloss). They decide for you while emotions are running." +
      end(),
  },
  {
    title: "One-minute checklist",
    sub: "Before you buy",
    text: () =>
      "What to check in one minute before buying. ✅\n\n" +
      "1. Coin size: very small coins fall easily.\n" +
      "2. Buys vs sells: there should be clearly more buys.\n" +
      "3. Trade costs: the bot shows them in the warning before you buy.\n" +
      "4. Similar coins: how they ended up.\n" +
      "5. Your amount: are you ready to lose all of it?\n\n" +
      "If any answer is \"not sure\", practice in /sim." +
      end(),
  },
  {
    title: "Amount and costs: an example",
    sub: "How costs depend on the amount",
    text: () =>
      "How costs depend on the amount. 🧮\n\n" +
      `The bot fee is ${fee()}${promo()} on each buy and sell. There are also small network fees of about ${solTxt(netSol())} SOL per trade, no matter the amount.` +
      (rentBack() ? ` The deposit for the coin's spot (about ${solTxt(RENT_PART_SOL)} SOL) comes back when you sell the whole coin.` : "") +
      ` Roughly, for a full buy + sell:\n` +
      `• a 0.01 SOL trade: about ${pct(costPct(0.01))}% of the amount or more;\n` +
      `• a 0.1 SOL trade: about ${pct(costPct(0.1))}%;\n` +
      `• a 1 SOL trade: about ${pct(costPct(1))}%.\n\n` +
      "Slippage isn't included, it comes on top. It's an estimate, but it shows the point: on very small amounts, costs eat a noticeable part of the gain." +
      end(),
  },
  {
    title: "How \"similar coins\" works",
    sub: "Where the history comes from",
    text: () =>
      "How does the bot know what happened to similar coins? 🔍\n\n" +
      "It saves data about coins it signalled before and compares a new coin with those that had a similar move. Then it shows how they ended up: how many were cheaper an hour later, how many dropped a lot.\n\n" +
      "It's a look at the past. Every coin has its own story, and the past doesn't guarantee the future." +
      end(),
  },
  {
    title: "FAQ",
    sub: "Common questions",
    text: () =>
      "Answers to common questions. 💬\n\n" +
      `• Is the bot paid? Using it is free. A ${fee()} fee${promo()} is taken only from real trades.\n` +
      "• Does it trade by itself? No. You decide whether to buy.\n" +
      "• Is my money safe? Everyone has their own wallet, and you can take the key with /export. But you have to protect any wallet yourself.\n" +
      "• Can I try without money? Yes, there's practice mode." +
      end(),
  },
  {
    title: "One month together",
    sub: "Vote: what's next?",
    text: () =>
      "One month together! 🎉\n\n" +
      "What we have: clear coin messages, all costs counted, practice mode with a leaderboard, protection from big losses and personal stats.\n\n" +
      "Vote with a reaction, what next?\n" +
      "👍 more how-to posts\n" +
      "🔥 new bot features\n" +
      "❤️ answers to readers' questions" +
      end(),
  },
  {
    title: "Invite a friend",
    sub: "Practice mode is a safe start",
    text: () =>
      "Know someone curious about memecoins but afraid to lose money? 🤗\n\n" +
      "Show them practice mode: it helps to learn without risk. The bot link is below. And if you want a share of the fee, get your personal link with /ref." +
      end(),
  },
  // ---- Month two ----
  {
    title: "Month two",
    sub: "What's coming next",
    text: () =>
      "Our channel is one month old! 🎉 Thanks for reading.\n\n" +
      "In month one we covered the basics: reading bot messages, practice mode, costs, take-profit and stop-loss.\n\n" +
      "In month two we go deeper:\n" +
      "• why most new coins get cheaper and how to live with it;\n" +
      "• how the bot picks coins;\n" +
      "• emotions, mistakes and wallet safety;\n" +
      "• breakdowns with examples.\n\n" +
      "Got a question? Message the bot and we'll answer in posts." +
      end(),
  },
  {
    title: "Why coins get cheaper",
    sub: "The honest truth about the main risk",
    text: () =>
      "Let's be straight: most new memecoins are cheaper an hour later than when interest showed up. 📉\n\n" +
      "Why:\n" +
      "• thousands of coins launch every day, and there aren't enough buyers for all;\n" +
      "• many are created just to sell quickly to the first buyers;\n" +
      "• a burst of interest is often followed by a wave of selling.\n\n" +
      "What it means: the key isn't to guess \"the one\" coin, it's to not lose much on the rest. That's why the bot filters coins, shows costs and suggests setting a stop-loss in advance." +
      end(),
  },
  {
    title: "How the bot picks coins",
    sub: "Six conditions",
    text: () =>
      "The bot sends a coin only if it passes all conditions. 🔍\n\n" +
      "Right now they are:\n" +
      "1. The coin is 2 to 25 minutes old.\n" +
      "2. Its size (market cap) is $8K–60K.\n" +
      "3. At least 8 buys in 5 minutes.\n" +
      "4. At least 1.4x more buys than sells.\n" +
      "5. Volume of $900+ in 5 minutes.\n" +
      "6. Price is up in 5 minutes, but not skyrocketing: +3% to +60%.\n\n" +
      "Plus a check that the coin can be sold. And no more than 15 messages an hour, so you're not flooded.\n\n" +
      "The conditions filter noise but don't guarantee growth." +
      end(),
  },
  {
    title: "The history under a signal",
    sub: "How often similar coins grew",
    text: () =>
      "We updated the info under every bot message. 📊\n\n" +
      "Now you can see:\n" +
      "• how many similar coins grew +20% or more within two weeks;\n" +
      "• how many grew +50%;\n" +
      "• how many doubled;\n" +
      "• how high every tenth one went.\n\n" +
      "And below that: how many of them were cheaper an hour later than at the message price.\n\n" +
      "The main takeaway: growth is usually short. If you want to catch it, set your sell target in advance." +
      end(),
  },
  {
    title: "Growth is often short",
    sub: "Set your target in advance",
    text: () =>
      "A coin is up 40% in five minutes, and ten minutes later it's back where it was. Sound familiar? ⏱\n\n" +
      "With memecoins this happens a lot. While you stare at the chart thinking \"a bit more\", the growth ends.\n\n" +
      "What helps:\n" +
      "• set a target in advance: /tp 30, sell at +30%;\n" +
      "• set a stop: /sl 15, sell at −15%;\n" +
      "• test your numbers in practice mode (/sim).\n\n" +
      "The bot sells by itself, even if you're busy at that moment." +
      end(),
  },
  {
    title: "Trailing stop",
    sub: "A stop that follows the price",
    text: () =>
      "A trailing stop is a stop that follows the price up. 🧲\n\n" +
      "Example: /trail 15. You bought at 1.00. The price rose to 1.50, the stop moved up and now sits 15% lower: about 1.27. If the price turns, the bot sells around that level and keeps part of the gain.\n\n" +
      "Why it's better than a normal stop: no need to move it by hand.\n\n" +
      "Limitation: in a sharp crash the price can jump past the level, and the sale comes out lower." +
      end(),
  },
  {
    title: "Daily loss limit",
    sub: "Brakes for bad days",
    text: () =>
      "Everyone has bad days. The danger isn't that. It's the urge to \"win it back fast\". 🛑\n\n" +
      "Daily loss limit: /dayloss 0.2. If you lose 0.2 SOL in a day, the bot stops accepting new buys until tomorrow.\n\n" +
      "It's like an emergency brake: it doesn't make the ride faster, but it keeps you from crashing into a wall.\n\n" +
      "See all your settings in one message: /settings." +
      end(),
  },
  {
    title: "Practice leaderboard",
    sub: "/simtop",
    text: () =>
      "Practice mode has a 7-day leaderboard. 🏆\n\n" +
      "/simtop shows the best results on virtual trades. Names are hidden, short codes instead. To get in, you need at least 3 closed trades.\n\n" +
      "Why: to see what results are realistic and compare your own.\n\n" +
      "Remember: practice has no nerves and no rush, real life does. Results with real money can be worse." +
      end(),
  },
  {
    title: "Week five recap",
    sub: "Key takeaways",
    text: () =>
      "Week recap 🗓\n\n" +
      "• Most new coins are cheaper an hour later. The key is not guessing, it's not losing much.\n" +
      "• The bot sends a coin only if it passes 6 conditions.\n" +
      "• The info under a signal now shows how often similar coins grew.\n" +
      "• Growth is usually short: set your sell target in advance.\n" +
      "• Trailing stop and daily limit protect you from extra losses.\n\n" +
      "Which topic was most useful? Message the bot." +
      end(),
  },
  {
    title: "What is market cap",
    sub: "How big a coin is",
    text: () =>
      "Market cap is the price of one coin multiplied by the number of all coins. 💰\n\n" +
      "Simply: how \"big\" a coin is. A $10K coin is tiny; a $1M coin is already noticeable.\n\n" +
      "Why it matters:\n" +
      "• a small coin is easy to pump and easy to crash;\n" +
      "• the smaller the coin, the more one big sale moves the price.\n\n" +
      "The bot looks at coins from $8K to $60K: not empty anymore, but still young." +
      end(),
  },
  {
    title: "Liquidity",
    sub: "How easy it is to sell",
    text: () =>
      "Liquidity is how much money sits in the coin's pool, where your money comes from when you sell. 💧\n\n" +
      "With low liquidity, even a small sale crashes the price. You tapped \"Sell\" at 1.00 but got 0.85.\n\n" +
      "That's why the bot estimates in advance how much you'd lose on the sale itself. If the loss is too big, it won't show you that coin.\n\n" +
      "This doesn't protect from price drops, but it helps you avoid coins that are hard to exit." +
      end(),
  },
  {
    title: "The second check",
    sub: "Right before you buy",
    text: () =>
      "A minute can pass between the coin message and your buy. With memecoins, a lot changes in a minute. 🔁\n\n" +
      "So when you tap \"Buy\", the bot checks the coin again: can it still be sold, and hasn't selling become too costly?\n\n" +
      "If something's wrong, the bot warns you and won't buy blindly.\n\n" +
      "It's one more filter, not a guarantee: a coin can go bad after you buy, too." +
      end(),
  },
  {
    title: "Signs of a trap",
    sub: "How to spot a bad coin",
    text: () =>
      "How to suspect a trap coin? 🪤\n\n" +
      "Warning signs:\n" +
      "• almost no sells, only buys: maybe selling is blocked;\n" +
      "• one wallet holds a very large share of the coins;\n" +
      "• a test sale shows a huge loss;\n" +
      "• the name copies a famous coin.\n\n" +
      "The bot checks simple cases itself. But new schemes keep appearing, so the best protection is a small amount and a stop." +
      end(),
  },
  {
    title: "Greed and fear",
    sub: "Two emotions that cost the most",
    text: () =>
      "Two emotions get in the way most. 🎭\n\n" +
      "Greed: \"I'll hold a bit longer\", and profit turns into loss.\n" +
      "Fear: you sell on the first dip, and then the price goes up without you.\n\n" +
      "What helps:\n" +
      "• decide before buying where you exit in profit and where in loss;\n" +
      "• let take-profit and stop-loss do it;\n" +
      "• don't watch the chart every second.\n\n" +
      "Rules set in advance are calmer than emotions in the moment." +
      end(),
  },
  {
    title: "Don't chase losses",
    sub: "Pause after a losing trade",
    text: () =>
      "Lost on a trade and want to jump into the next one to win it back? That's the most expensive habit. 🎲\n\n" +
      "After a loss, people risk more and think less. Two or three trades like that in a row can wipe out everything.\n\n" +
      "Simple rule: after a losing trade, pause. At least 30 minutes, better until tomorrow.\n\n" +
      "The daily limit (/dayloss) helps: the bot stops buys by itself when your loss limit is reached." +
      end(),
  },
  {
    title: "Week six recap",
    sub: "Key takeaways",
    text: () =>
      "Week recap 🗓\n\n" +
      "• Market cap is coin size: small coins pump easily and crash easily.\n" +
      "• Liquidity decides how much you lose on the sale itself.\n" +
      "• The bot re-checks a coin before you buy.\n" +
      "• Trap signs: no sells, one big holder, huge loss on a test sale.\n" +
      "• Greed and fear are cured by rules set in advance.\n" +
      "• After a loss: pause, not a new trade.\n\n" +
      "Questions? Message the bot." +
      end(),
  },
  {
    title: "The bot fee",
    sub: "What you pay and why",
    text: () =>
      `The bot is free, but it takes a ${fee()} fee${promo()} on every real trade. 🧾\n\n` +
      `Example: buy for 0.5 SOL and the fee is ${(0.5 * feeNum()) / 100} SOL. Sell it and that's another ${fee()} of the sale amount.\n\n` +
      "Where it goes: servers and bot development. Part of it goes to the person who invited you, if you came through their link.\n\n" +
      "In practice mode the fee is counted too, but the money is virtual. We show all costs in advance, so there are no surprises." +
      end(),
  },
  {
    title: "Why tiny amounts don't pay",
    sub: "Fixed fees eat small trades",
    text: () =>
      "Why are costs more noticeable on a 0.01 SOL trade? 🔎\n\n" +
      `Besides the ${fee()} fee, there are payments that don't depend on the amount: the network fee and the deposit for a coin spot in your wallet (about ${solTxt(RENT_PART_SOL)} SOL).` +
      (rentBack() ? ` The bot returns the deposit when you sell the whole coin.` : "") + `\n\n` +
      `On 1 SOL that's a drop: about ${pct(costPct(1))}% together with the fee. On 0.01 SOL it's already ${pct(costPct(0.01))}% or more. The gap between buy and sell prices comes on top.\n\n` +
      "Takeaway: tiny amounts are fine to get to know the bot, but costs take the biggest share there. For learning, use practice mode." +
      end(),
  },
  {
    title: "Your wallet in Phantom",
    sub: "Open the same wallet in another app",
    text: () =>
      "Your wallet in the bot is a regular Solana wallet. You can open it in another app too, like Phantom. 👛\n\n" +
      "How:\n" +
      "1. /export: the bot sends your private key. The message deletes itself after a minute.\n" +
      "2. In Phantom, choose \"Import wallet\" and paste the key.\n\n" +
      "Now the wallet is visible in both places.\n\n" +
      "Important: the key is full access to your money. Don't keep it in chats and never show it to anyone." +
      end(),
  },
  {
    title: "Safety",
    sub: "Rules that protect your money",
    text: () =>
      "A few rules that protect your money. 🔐\n\n" +
      "• Never send your private key to anyone. Not \"support\", not an \"admin\", not us.\n" +
      "• We never message first asking for your key or a transfer.\n" +
      "• Check the bot name: the real one is @you_sniper_bot. Copies with similar names exist.\n" +
      "• Don't tap \"claim your gift\" links in private messages.\n\n" +
      "If something looks suspicious, better do nothing and ask us." +
      end(),
  },
  {
    title: "Why there aren't many signals",
    sub: "Quiet hours are normal",
    text: () =>
      "Sometimes there are many messages, sometimes none for an hour. Why? 🔕\n\n" +
      "The bot sends a coin only if it passes all conditions. In quiet times there are few such coins.\n\n" +
      "And to avoid flooding you in busy times, the bot sends no more than 15 messages an hour.\n\n" +
      "Few messages is normal. Better to skip a weak coin than buy it out of boredom." +
      end(),
  },
  {
    title: "Trade journal",
    sub: "Learn from your own numbers",
    text: () =>
      "The fastest way to learn is to look at your own trades. 📒\n\n" +
      "/mystats shows your real trades for 7 days: how many in profit, how many in loss, how they closed (target, stop or manually) and the total after all costs.\n\n" +
      "Worth noticing:\n" +
      "• does your stop trigger often;\n" +
      "• are you selling by hand too early;\n" +
      "• which amounts give a decent result after costs.\n\n" +
      "For practice mode, /simstats shows the same." +
      end(),
  },
  {
    title: "Week seven recap",
    sub: "Key takeaways",
    text: () =>
      "Week recap 🗓\n\n" +
      `• The bot takes ${fee()} from each real trade, and you see it in advance.\n` +
      "• On tiny amounts, fixed fees are the most noticeable.\n" +
      "• You can open your wallet in Phantom via /export.\n" +
      "• Never send your key to anyone, not even us.\n" +
      "• Few messages is normal.\n" +
      "• /mystats and /simstats help you learn from your own numbers.\n\n" +
      "What should we cover next? Message the bot." +
      end(),
  },
  {
    title: "Memecoin myths",
    sub: "Three popular ones",
    text: () =>
      "Three popular myths. 🧐\n\n" +
      "\"It's easy to get rich on memecoins.\" Success stories are loud, losses are quiet. Most coins get cheaper.\n\n" +
      "\"There's insider info on which coin will pump.\" If someone sells you that, it's most likely a scam.\n\n" +
      "\"The bot will make money for me.\" Our bot buys nothing without you and doesn't know the future. It saves time and shows numbers.\n\n" +
      "A sober view is the best protection." +
      end(),
  },
  {
    title: "What makes us different",
    sub: "Calm decisions with numbers",
    text: () =>
      "There are many memecoin bots. What makes us different? 🧩\n\n" +
      "• Plain, simple language, no trader jargon.\n" +
      "• Practice mode with virtual money: learn without risk.\n" +
      "• All costs shown before you buy.\n" +
      "• History of similar coins under every signal.\n" +
      "• We don't promise income and we're honest about risks.\n\n" +
      "Our goal: you make decisions calmly, with the numbers in front of you." +
      end(),
  },
  {
    title: "Partnership for channels",
    sub: "Earn 20% of the bot fee",
    text: () =>
      "Run a crypto channel or chat? Let's partner up. 🤝\n\n" +
      "/ref gives you your personal link. Everyone who joins with it is linked to you forever. You get 20% of the bot fee from each of their real trades. Automatically, in SOL, to your wallet in the bot.\n\n" +
      "You'll also see how many people joined and how much you've earned.\n\n" +
      "Need ready-made texts and images for a post? Message us." +
      end(),
  },
  {
    title: "First trade checklist",
    sub: "Before you use real money",
    text: () =>
      "Getting ready for your first trade with real money? Go through the list. ✅\n\n" +
      "1. Tried practice mode for at least 5–10 trades.\n" +
      "2. Know what the costs will be on your amount.\n" +
      "3. Set a target: /tp.\n" +
      "4. Set a stop: /sl.\n" +
      "5. Turned on the daily limit: /dayloss.\n" +
      "6. The amount is one you're fine losing completely.\n\n" +
      "All checked? You can try. If not, better practice some more." +
      end(),
  },
  {
    title: "Q&A",
    sub: "Your common questions",
    text: () =>
      "Answers to common questions. 💬\n\n" +
      "• Does the bot buy by itself? No, only when you tap. It only sells by itself, at your target and stop.\n" +
      "• Why did the coin drop right after I bought? It happens a lot: memecoin growth is short.\n" +
      "• Can I withdraw my money? Yes, it's your wallet: get the key with /export and open the wallet in Phantom.\n" +
      "• Is practice mode free? Yes, completely.\n\n" +
      "Didn't find your question? Message the bot." +
      end(),
  },
  {
    title: "Month two recap",
    sub: "The main things to remember",
    text: () =>
      "Two months of the channel! The main things to remember. 🗓\n\n" +
      "• Most new coins get cheaper. Protect your money instead of chasing pumps.\n" +
      "• The bot filters coins by 6 conditions and checks they can be sold.\n" +
      "• Growth is usually short: set target and stop in advance.\n" +
      "• Costs are shown before you buy; on tiny amounts they're high.\n" +
      "• Practice mode is the best way to learn without risk.\n" +
      "• Your wallet key is yours only.\n\n" +
      "Thanks for being with us!" +
      end(),
  },
  {
    title: "Thank you & what's next",
    sub: "More examples and features ahead",
    text: () =>
      "Thanks for reading the channel! 💙\n\n" +
      "Next up: more breakdowns with live examples, new features and answers to your questions.\n\n" +
      "If the channel helped you, forward any post to a friend who's into crypto. And if you want a share of the fee from their trades, get your personal link with /ref.\n\n" +
      "Send questions and post ideas to the bot." +
      end(),
  },
];

interface St {
  startedAt: number;
  sent: Record<string, number>;
  fails: Record<string, number>;
  lastError?: string;
}

function load(): St {
  try {
    if (fs.existsSync(STATE)) return { startedAt: 0, sent: {}, fails: {}, ...JSON.parse(fs.readFileSync(STATE, "utf-8")) };
  } catch {
    // start empty
  }
  return { startedAt: 0, sent: {}, fails: {} };
}
const st: St = load();
const save = () => {
  try {
    fs.writeFileSync(STATE, JSON.stringify(st), "utf-8");
  } catch (e) {
    console.error("Не удалось сохранить английский план:", e);
  }
};

const SLOT_OFFSET = (SEND_HOUR_UTC * 60 + SEND_MIN) * 60_000;
/** Последнее время публикации (каждый день в SEND_HOUR_UTC), которое уже наступило к моменту t */
function slotAtOrBefore(t: number): number {
  const s = t - (t % 86_400_000) + SLOT_OFFSET;
  return s <= t ? s : s - 86_400_000;
}
/** Ближайшее время публикации после момента t */
const slotAfter = (t: number) => slotAtOrBefore(t) + 86_400_000;
const GAP = 20 * 3600_000;

const fmt = (ts: number) => {
  const d = new Date(ts + MSK);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getUTCDate())}.${p(d.getUTCMonth() + 1)} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())} МСК`;
};

const imgPath = (i: number) => path.join(process.cwd(), `guide_en_${i + 1}.png`);

export function planEnStatus(): string {
  const lines = PLAN_EN.map((p, i) => {
    const s = st.sent[i];
    let when = "—";
    if (s) when = `✅ ${fmt(s)}`;
    else if (st.startedAt) {
      const k = PLAN_EN.slice(0, i).filter((_, j) => !st.sent[j]).length; // сколько неотправленных перед ним
      const lastSent = Math.max(0, ...Object.values(st.sent));
      const first = slotAfter(Math.max(lastSent ? lastSent + GAP - 1 : 0, st.startedAt, Date.now() - 1));
      when = `⏳ ${fmt(first + k * 86_400_000)}`;
    }
    return `${i + 1}. ${p.title} — ${when}`;
  });
  const sentCount = Object.keys(st.sent).length;
  return (
    `🇬🇧 Английский канал: ${process.env.CONTENT_CHANNEL_EN_ID || "не задан (CONTENT_CHANNEL_EN_ID)"}\n` +
    `Отправлено ${sentCount} из ${PLAN_EN.length}. ${st.startedAt ? "Публикации идут." : "Публикации не запущены."}\n\n` +
    lines.join("\n") +
    (st.lastError ? `\n\nПоследняя ошибка: ${st.lastError}` : "") +
    "\n\n/planen 3 — текст поста 3\n/planen go — запустить: по одному посту в день в " +
    fmt(Date.UTC(2000, 0, 1, SEND_HOUR_UTC, SEND_MIN)).slice(6) +
    "\n/planen test — пробный пост\n/planen now — отправить следующий пост сейчас\n/planen stop — остановить\n/planen reset — начать заново с поста 1"
  );
}

export function planEnPreview(n: number): string | null {
  const p = PLAN_EN[n - 1];
  return p ? p.text() : null;
}

export function planEnGo(): string {
  // Уже отправленные посты не повторяются: план продолжается со следующего неотправленного
  st.startedAt = Date.now();
  st.fails = {};
  st.lastError = undefined;
  save();
  const lastSent = Math.max(0, ...Object.values(st.sent));
  const next = PLAN_EN.findIndex((_, k) => !st.sent[k]);
  if (next < 0) return "Все английские посты уже отправлены.";
  return `✅ Английский план запущен. Пост ${next + 1} уйдёт ${fmt(slotAfter(Math.max(lastSent ? lastSent + GAP - 1 : 0, st.startedAt)))}, дальше по одному в день.`;
}

/** Начать английский план заново с поста 1 (на случай, если нужно повторить) */
export function planEnReset(): string {
  st.sent = {};
  st.fails = {};
  st.startedAt = 0;
  st.lastError = undefined;
  save();
  return "🔄 Английский план сброшен: при запуске /planen go начнётся с поста 1.";
}

export function planEnStop(): string {
  st.startedAt = 0;
  save();
  return "⛔ Публикации в английский канал остановлены. Отправленные посты остаются.";
}

type Send = (text: string, imagePath: string) => Promise<void>;

async function sendIndex(i: number, send: Send): Promise<void> {
  try {
    await send(PLAN_EN[i].text(), imgPath(i));
    st.sent[i] = Date.now();
    st.lastError = undefined;
  } catch (e) {
    st.fails[i] = (st.fails[i] ?? 0) + 1;
    st.lastError = `пост ${i + 1}: ${e instanceof Error ? e.message : String(e)}`;
    console.error(`Не удалось отправить английский пост ${i + 1}:`, e);
    save();
    throw e;
  }
  save();
}

/** Отправить следующий неотправленный пост прямо сейчас */
export async function planEnSendNext(send: Send): Promise<string> {
  const i = PLAN_EN.findIndex((_, k) => !st.sent[k]);
  if (i < 0) return "Все английские посты уже отправлены.";
  await sendIndex(i, send);
  return `✅ Английский пост ${i + 1} «${PLAN_EN[i].title}» отправлен.`;
}

/** Вызывается раз в минуту */
export async function planEnTick(send: Send) {
  if (!st.startedAt) return;
  const slot = slotAtOrBefore(Date.now());
  if (slot <= st.startedAt) return; // первое время публикации после запуска ещё не наступило
  const lastSent = Math.max(0, ...Object.values(st.sent));
  if (lastSent >= slot) return; // в этот день пост уже был
  if (Date.now() - lastSent < GAP) return; // и не чаще раза в 20 часов (например, после /planen now)
  const i = PLAN_EN.findIndex((_, k) => !st.sent[k]);
  if (i < 0) return;
  if ((st.fails[i] ?? 0) >= 3) return; // три неудачи — ждём владельца
  await sendIndex(i, send).catch(() => {});
}
