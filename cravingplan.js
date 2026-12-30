/* Recovery activities opened by Start Now on the Home card.
   Start Now shows a picker of 11 short activities. Each one is a guided worksheet (3-4 steps, under 5 minutes)
   that saves to the Notebook (S.notebook), can be edited or repeated, and keeps a draft if the user leaves midway.
   Text the user writes or picks is shown in green. The first save each day counts as the day's activity. */
'use strict';
(function () {
  const L5 = ['Mild', 'Noticeable', 'Strong', 'Very strong', 'Intense'];
  const FEEL = ['Stress', 'Anger', 'Sadness', 'Anxiety', 'Loneliness', 'Boredom', 'Pain', 'Tiredness'];
  const DOING = ['Ride the wave (urge surfing)', 'Square breathing', 'Call or text someone', 'Go for a walk', 'Drink water or tea', 'Keep my hands busy', 'Change rooms'];
  const STRAT = ['Pause and breathe', 'Get involved in a distracting activity', 'Talk it through', 'Urge surf', 'Challenge your thoughts', 'Something else'];
  const nowStr = () => fmtD(today());
  const T = (k, q, ph, o = {}) => ({ k, type: 'text', q, ph, ...o });
  const C = (k, q, opts, o = {}) => ({ k, type: 'chips', q, opts, ...o });
  const SC = (k, q, labels) => ({ k, type: 'scale', q, labels: labels || L5 });
  const R = (k, q, max, lo, hi, min = 0) => ({ k, type: 'rng', q, max, min: min, lo, hi });          // slider
  const G = (phases, rounds, note, o = {}) => ({ type: 'guide', phases, rounds, note, ...o });
  const I = html => ({ type: 'info', html });                                                         // reading block
  const RS = html => ({ type: 'res', html });                                                         // resource card (pink)
  const LK = (links, label) => ({ type: 'link', links, label });                                      // links to lessons / activities (yellow)
  const step = (t, d, fields, info) => ({ t, d, fields, info });
  const L_ = { sb: ['a:square-breathing', 'Square Breathing'], da: ['a:distract', 'My Distracting Activities'], ss: ['a:support', 'Reaching for Social Support'], us: ['a:urge-surfing', 'Ride the Wave with Urge Surfing'], gb: ['a:good-bad', 'Remembering the Good and the Bad'], cp: ['a:craving-plan', 'Make a Craving Plan'], tr: ['a:triggers', 'What Are My Triggers?'], tt: ['a:track', 'Track My Triggers'] };

  const freshRun = () => { if (!S.cpPos && !Object.keys(S.cpDrafts || {}).length && !Object.keys(S.cpOpened || {}).length) { S.cpBase = nb().length; save(); } };
  const ACTS = [
    { id: 'craving-plan', custom: 'plan', t: 'Make a Craving Plan', ic: 'target', mins: 4, intro: 'Cravings can come when you least expect them, so it is a good idea to be prepared. Name your plan, pick two or three coping strategies, and say how you will put them into practice. Your plan is saved in Journaling, and you can update it or make a new one any time.',
      steps: [
        step('Name my plan', 'Give it a name you will recognise.', [T('name', 'Name for my Dealing with Craving Plan', 'e.g. My evening plan', { rows: 1 }), I('<b>Coping strategies to choose from</b><ul><li>Pause and breathe</li><li>Get involved in a distracting activity</li><li>Talk it through</li><li>Urge surf</li><li>Challenge your thoughts</li></ul><p>Want to try one first?</p>'), LK([L_.sb, L_.da, L_.ss, L_.us, L_.gb])]),
        step('Strategy 1', 'Pick a strategy and say how you will do it.', [C('c1', 'Strategy 1', STRAT, { single: true }), T('n1', 'What do I need to do to make this happen?', 'Where will I do it? Is it available wherever I am? Do I need to prepare anything?')]),
        step('Strategy 2', 'A second option gives you a back-up.', [C('c2', 'Strategy 2', STRAT, { single: true }), T('n2', 'What do I need to do to make this happen?', 'Where will I do it? Is it available wherever I am? Do I need to prepare anything?')]),
        step('Strategy 3', 'Optional, but a third is a good idea.', [C('c3', 'Strategy 3', STRAT, { single: true }), T('n3', 'What do I need to do to make this happen?', 'Where will I do it? Is it available wherever I am? Do I need to prepare anything?')])
      ] },
    { id: 'triggers', custom: 'page', tone: 'b', t: 'What Are My Triggers?', ic: 'eye', mins: 4, intro: 'It is important to learn how to recognise the triggers for cravings and urges to use, so you can reduce your exposure to them. Think about which of the common triggers apply to you.',
      steps: [
        step('Common triggers', 'Tap any that apply to you.', [C('common', 'Common triggers', ['Seeing drugs or substances, or objects linked to use', 'Seeing other people high or using', 'People, places, times or situations linked to use', 'Emotions such as frustration, fatigue or stress', 'Positive emotions such as excitement', 'Physical feelings: sick, shaky, exhausted, tense'])]),
        step('My triggers', 'First, make a list of your craving triggers.', [T('list', 'My craving triggers', 'one per line', { rows: 5 })]),
        step('What I can avoid', 'Triggers I can avoid or be less exposed to.', [T('avoid', 'Triggers I can avoid or reduce my exposure to', 'e.g. not having substances in my home', { rows: 5 })])
      ] },
    { id: 'track', custom: 'page', tone: 'o', t: 'Track My Triggers', ic: 'pencil', mins: 3, intro: 'This activity is for tracking the triggers that pop up as you go about your day. Record the people, places, feelings and situations that prompt cravings today, what you thought and felt, what you did, and what came of it. Add a new entry each time.',
      steps: [
        step('When and what set me up', 'What sets me up to use?', [T('when', 'Date and time', 'e.g. today, around 9 pm', { rows: 1, def: nowStr }), T('trigger', 'Triggers: what sets me up to use?', 'the person, place, feeling or situation')]),
        step('Thoughts, feelings, behavior', 'No judgment, just what happened.', [T('tf', 'What was I thinking and feeling when confronted by my trigger?', 'the thoughts and feelings'), T('behavior', 'What did I do when confronted by my trigger?', 'even a small step counts')]),
        step('What came of it', 'Both sides, honestly.', [T('pos', 'What positive things happened because of my actions?', 'e.g. I felt proud'), T('neg', 'What negative things happened because of my actions?', 'e.g. I felt guilty')])
      ] },
    { id: 'analyze', t: 'Analyzing My Triggers and Craving Plan', ic: 'book', mins: 5, intro: 'Look back at a time you were triggered. Describe the situation, what you felt and did, what helped and what did not, and what you will do differently next time.',
      steps: [
        step('Situation', 'Describe where you were and what was happening.', [T('date', 'Date and time', 'e.g. Friday, 7 pm', { rows: 1, def: nowStr }), T('loc', 'Location', 'where were you?', { rows: 1 }), T('who', 'Who were you with?', 'names or "alone"', { rows: 1 }), T('what', 'What was happening?', 'a few words is fine'), C('type', 'Trigger type: select all that apply', ['Social (friends, parties, bars)', 'Emotional (stress, anxiety, boredom, sadness)', 'Environmental (smell, music, location)', 'Routine or habit (after work, weekends, celebrations)', 'Thought-based (e.g. "I deserve it")', 'Other']), T('typeOther', 'If other, what?', 'optional', { rows: 1 })]),
        step('Thoughts and feelings', 'What went through your mind, and how strong was it?', [T('thoughts', 'What went through my mind?', 'the thoughts in the moment'), T('emotion', 'What was I feeling?', 'e.g. anxious, angry, lonely', { rows: 1 }), R('emoInt', 'How intense was that feeling?', 10, 'None', 'Most intense'), R('urge', 'Urge level: how strong was my urge to use?', 10, 'None', 'Strongest')]),
        step('What I did', 'And the coping skills I used.', [C('did', 'What I did: select one or more', ['Used substances', 'Did not use substances', 'Left the situation', 'Used a coping skill', 'Other']), T('happened', 'Briefly, what happened?', ''), C('coping', 'Coping strategies used: select any that apply', ['Called or texted someone', 'Had a non-alcoholic drink', 'Left early', 'Distracted myself', 'Urge surfing', 'Deep breathing', 'Other']), R('eff', 'How effective was it?', 10, 'Not at all', 'Very effective')]),
        step('Outcome', 'How things looked afterward.', [T('after', 'How did I feel afterward?', ''), T('conseq', 'Any consequences, positive or negative?', '')]),
        step('What helped, and next time', 'Learn from it.', [T('helped', 'What helped', ''), T('didnt', 'What did not help', ''), T('next', 'Three things I will do differently next time', 'one per line', { rows: 4 })])
      ] },
    { id: 'internal', t: 'Observing and Tracking Internal Triggers', ic: 'heart', mins: 4, intro: 'Internal triggers are thoughts, emotions, body sensations or memories that raise the urge to use. They can show up anywhere, even in safe places. Practise noticing and naming them without acting on them.',
      steps: [
        step('Noticing practice', 'Name what is happening inside, then choose what to do.', [I('<b>Common internal triggers</b><ul><li>Stress, anger, loneliness, shame</li><li>Overconfidence ("I can handle just a little")</li><li>Physical discomfort: pain, fatigue, tension</li><li>Mentally replaying the relief using once gave</li></ul><p>Label it: "this is anxiety", "this is craving", "this is an old thought". That creates space between the feeling and what you do next.</p>'), T('noticed', 'What I noticed inside me', 'e.g. a tight chest, "I deserve a drink"')]),
        step('What I did', 'Small steps count as success.', [R('int', 'Intensity rating', 10, 'None', 'Most intense'), T('did', 'What I did instead of using substances', 'pausing, stepping away, breathing, distracting myself'), T('result', 'What was the result after 20 minutes?', '')], 'Even small behaviors count as success if they helped lower the intensity of your urge.'),
        step('Reflect', 'Look at what you have noticed so far.', [T('often', 'What internal triggers seem to show up for me most often?', ''), T('helped', 'What helped interrupt or reduce the intensity of my urges, even slightly?', ''), T('early', 'What early signs can I watch for that my urge to use is growing?', '')], 'You do not have to eliminate internal triggers. Focus on recognising them early and responding on purpose, not automatically.')
      ] },
    { id: 'good-bad', t: 'Remembering the Good and the Bad', ic: 'clock', mins: 4, intro: 'During a craving, it is easy to remember only the good parts of using and forget the costs. Remind yourself of what you gain by staying sober and what giving in would cost you.',
      steps: [
        step('The good of not using', 'Better health and sleep, a sharper mind, steadier emotions, stronger relationships, more time, and extra money.', [T('p1', 'Positive benefit of sobriety #1', ''), T('p2', 'Positive benefit of sobriety #2', ''), T('p3', 'Positive benefit of sobriety #3', '')]),
        step('The cost of using', 'Guilt and shame, strained relationships, setbacks at work or school, health problems and withdrawal, and lost momentum.', [T('n1', 'Negative consequence of using #1', ''), T('n2', 'Negative consequence of using #2', ''), T('n3', 'Negative consequence of using #3', '')], 'Remind yourself what you have to lose, and that you will not really feel better if you relapse.')
      ] },
    { id: 'urges-log', t: 'Urges Log', ic: 'pencil', mins: 3, intro: 'Urges are not a sign of failure. They are like ocean waves: they rise, peak, and fade. You win every time you get through one without using. Keep a log of your urges and how you handle them. Add a new entry each time.',
      steps: [
        step('The urge', 'Date, situation and how strong.', [I('<b>An example log</b><div class="cp-ex"><p><i>4/16</i> Stressed after a disagreement with my boss. <b>75</b>. Shut myself in the office and relaxed. Felt better after 20 minutes.</p><p><i>4/17</i> Antsy at bedtime. <b>60</b>. Took a hot shower and listened to a relaxation tape. Shower worked better.</p><p><i>4/18</i> Went to the diner where I used to drink. <b>80</b>. Ordered tonic with lime. Close call: should have prepared in advance.</p><p><i>4/19</i> Payday, a coworker suggested partying. <b>68</b>. Suggested coffee instead. Coworker agreed.</p></div>'), T('when', 'Date', 'e.g. today', { rows: 1, def: nowStr }), T('situation', 'Situation or trigger, with thoughts and feelings', 'include any thoughts or feelings that seemed to trigger the urge'), R('strength', 'Urge intensity (1 to 100)', 100, 'Mild', 'Strongest', 1)]),
        step('How I handled it', 'What you did and whether it helped.', [T('coping', 'Coping behaviors', 'what I did'), C('helped', 'Did it help?', ['Helped a lot', 'Helped a little', 'Did not help'], { single: true }), T('mins', 'How long until the urge went away?', 'e.g. about 20 minutes', { rows: 1 })], 'If it feels like too much, tap HELP any time.')
      ] },
    { id: 'urge-surfing', t: 'Ride the Wave with Urge Surfing', ic: 'wave', mins: 5, intro: 'Urges are like ocean waves: small at first, then they grow, crest, and break. Instead of fighting the urge or obeying it, watch it as a changing experience. Ride the rising side, stay on top until it crests, and glide in. Each time you let an urge pass without using, future urges get weaker.',
      steps: [
        step('Before the wave', 'Name what you are facing.', [T('trigger', 'Trigger', 'what set it off?'), R('peak', 'How strong is the urge right now?', 10, 'None', 'Peak', 0)]),
        step('Ride it', 'Stay with each step for about 30 seconds.', [I('<b>The script</b><ol><li>Acknowledge the urge. Name it: "I am noticing a strong urge to use."</li><li>Notice your thoughts and feelings without trying to change them. Notice where they show up in your body. Breathe slowly and describe the sensations without judging.</li><li>Remind yourself it is okay to have urges. An urge is a feeling, not a "must". Some discomfort is okay. An urge is temporary and will pass on its own.</li></ol>'), G([['Acknowledge and name it', 30, 'up', 'Say: "I am noticing a strong urge to use."'], ['Notice it without judging', 30, 'hold', 'Where do you feel it in your body?'], ['Remind yourself it will pass', 30, 'down', 'A feeling, not a must. It is temporary.']], 1, 'Follow the circle. Stay with the urge for 2 to 3 minutes, then choose a safe action.')]),
        step('Log it', 'Reflecting makes the next wave easier.', [R('peak2', 'Peak intensity', 10, 'None', 'Peak', 0), T('mins', 'Minutes until it eased', 'e.g. 8', { rows: 1 }), C('safe', 'Safe action I chose', DOING), T('safeOther', 'Something else I did', 'optional', { rows: 1 })])
      ] },
    { id: 'support', t: 'Reaching for Social Support', ic: 'phone', mins: 3, intro: 'Talking with a peer mentor, sponsor, friend or family member can help you stay on track. It can be hard to reach out, but someone will listen. Start small by naming what kind of help you want. You may not even need to talk about the craving.',
      steps: [
        step('Pick the right person and moment', 'Match the ask to the person.', [I('<ul><li>Reach out to close friends or family for emotional support, practical favors, or advice.</li><li>Ask "Do you have a few minutes to chat?" before diving into heavy topics.</li><li>Do not wait until you hit empty. Asking early makes it easier to accept help.</li></ul>'), C('kinds', 'People I could reach out to', ['Family', 'Friend', 'Sponsor', 'Peer mentor', 'Counselor', 'Support group']), T('names', 'Their names and numbers', 'e.g. Sam 555-0100')]),
        step('Make it easy to say yes', 'Ask for something specific.', [I('<p>Instead of "I am struggling", try "I have had a rough day and would love company for a short walk". If you are not sure what you need, say that: "I do not even know what to ask for right now, I just do not want to be alone". Keep it two-way: stay curious about them and thank them for showing up.</p>'), T('say', 'What I could say', 'e.g. "Rough moment. Can you talk?"'), C('how', 'How I will reach them', ['Call', 'Text', 'In person', 'Video call'])]),
        step('Build new connections', 'Over time, grow your circle.', [I('<p>Start with shared activities, where you connect naturally with no pressure. Look in community spaces too.</p>'), C('conn', 'Things I could try', ['Join a class', 'Hobby club', 'Sports group', 'Volunteer project', 'Library or community center', 'Faith group', 'Peer support group']), RS('<b>If you are overwhelmed, reach out now</b><a href="tel:988">Call or text 988 · National Suicide Hotline</a><a href="sms:838255">Text 838255 · Veterans Helpline</a><a href="tel:18006624357">Call 1-800-662-4357 · SAMHSA Hotline</a>')])
      ] },
    { id: 'square-breathing', t: 'Pause and Breathe: Square Breathing', ic: 'wind', mins: 3, intro: 'Box breathing helps you slow down your breathing. Counting to four gives your mind something to do, calms your nervous system, and lowers stress in your body. You can do it anywhere: at work, at home, or in public.',
      steps: [
        step('Get set', 'Sit, stand or lie down.', [I('<p>If you are sitting, make sure your back is supported and your feet are on the floor. Notice the rise and fall of your chest and stomach. If your chest rises but your stomach does not, you are breathing shallowly. Let your stomach rise too.</p>'), C('len', 'Seconds per side. If four feels too long, start with two or three.', ['2 seconds', '3 seconds', '4 seconds'], { single: true }), SC('before', 'How tense do I feel right now?')]),
        step('Four steps', 'Repeat for about 30 seconds.', [I('<ol><li>Breathe in, counting to four slowly. Feel the air enter your lungs.</li><li>Hold your breath for four. Try not to inhale or exhale.</li><li>Slowly breathe out through your mouth for four.</li><li>Wait four seconds before you breathe in again.</li></ol>'), G([['Breathe in', 4, 'up'], ['Hold', 4, 'hold'], ['Breathe out', 4, 'down'], ['Wait', 4, 'hold']], 2, 'Follow the circle until you feel re-centered, relaxed and in control.', { scalable: true })]),
        step('Check in again', 'Notice any change.', [SC('after', 'How tense do I feel now?'), T('noticed', 'What I noticed', 'optional')])
      ] },
    { id: 'distract', t: 'My Distracting Activities', ic: 'run', mins: 4, intro: 'One way to deal with cravings is to get your mind on something else. A distracting activity helps you redirect your attention and get through the urge wave. Choose by how much energy you have and what kind of mental reset you need.',
      steps: [
        step('Quick and low-effort', 'For when you feel overwhelmed or tired.', [I('<ul><li><b>Sensory reset:</b> hold an ice cube, eat something sour, take a cold or warm shower, light a scented candle.</li><li><b>Short and light media:</b> funny animal videos, a comfort show, stand-up clips.</li><li><b>Fidget and move:</b> squeeze a stress ball, stretch, step outside for a short walk.</li></ul>'), C('low', 'Ones I would try', ['Sensory reset', 'Short and light media', 'Fidget and move'])]),
        step('Medium-effort', 'These work well for shifting your focus.', [I('<ul><li><b>Puzzles and word games:</b> crossword, Sudoku, jigsaw, or an A to Z game of movies, foods or places.</li><li><b>Everyday tasks:</b> tidy one small area, cook a simple snack, make a new playlist.</li><li><b>Connect:</b> call or text a friend about something unrelated to what is stressing you.</li></ul>'), C('mid', 'Ones I would try', ['Puzzles and word games', 'Everyday tasks', 'Connect'])]),
        step('High-effort and immersive', 'Best for longer breaks, when you have time to get into them.', [I('<ul><li><b>Hands-on projects:</b> draw, paint, build something, bake, garden.</li><li><b>Deep dive:</b> read an engaging book, or research a random topic you are curious about.</li><li><b>Get out and about:</b> a bookstore, library, museum, or a drive.</li></ul>'), C('high', 'Ones I would try', ['Hands-on projects', 'Deep dive', 'Get out and about'])]),
        step('My own list', 'Make it yours.', [T('top', 'My top three for the first 15 minutes of an urge', 'one per line', { rows: 3 }), T('where', 'Where I keep what I need', 'e.g. headphones by the door')])
      ] }
  ];

  const LESSONS = [
    { id: 'm1', t: 'What Cravings Can Look Like', mins: 3, practice: [['l:m3', 'Next lesson: Identifying Triggers']], blocks: [
      ['p', 'In the first module we talked about how a craving is a powerful feeling that pushes you toward using substances, even when you don’t want to. It can feel like a strong mental or physical need to use the drug. Cravings happen because a person used substances over a longer period of time and then stopped. It takes time for the brain and body to adjust to sobriety, and during that period of adjustment, cravings happen. Craving can happen during all stages of recovery and last for some time after you become sober. But don’t worry - cravings are a normal part of recovery and there are strategies you can learn to help you cope and stay successful. Let’s take a look at some facts about craving.'],
      ['p', '<b>Cravings look different for everyone.</b> Here are some ways cravings might show up for you:'],
      ['ul', ['Physical feelings: You might feel shaky, sweaty, or have a racing heart.', 'Thoughts: You might think, “I want to use,” or “It would be fun to get high.”', 'Emotions: Cravings can come with feelings like anxiety, frustration, or sadness.', 'Behaviors: You might find yourself lingering near places where you’ve used substances before, or spending time with others who are still using.'], 'feel'],
      ['p', '<b>Cravings are predictable.</b> They are frequently triggered by exposure to certain things, which we call triggers. Triggers can be internal (like your thoughts, emotions, and physical sensations in your body) or external (like the people, places, events, and objects around you). Building awareness of your craving triggers can help you avoid or manage them.'],
      ['p', '<b>Cravings might feel intense, but they are temporary.</b> Most cravings only last a few minutes. Think of a craving like a wave in the ocean. It starts small, gets bigger, and then crashes and disappears. Even though cravings can feel overwhelming at first, they are time-limited and will pass. The key is not giving in to the craving. The more you ignore the craving and choose not to drink, the weaker it becomes.'],
      ['p', '<b>Cravings get easier over time.</b> At the start of your recovery, cravings may be stronger and more frequent. But over time, they will get weaker and less intense. Each time you resist the urge to use, the craving loses power. Stopping substance use completely is the fastest way to get rid of cravings. If you don’t reward a craving with the drug, it will eventually go away. By staying sober, even when cravings are strong, you’ll find that the cravings become less powerful and easier to ignore. The more you practice coping with cravings over time, the better you will be at handling them.']] },
    { id: 'm3', t: 'Identifying Triggers to Reduce the Frequency of Cravings', mins: 3, practice: [['a:craving-plan', 'Make a Craving Plan'], ['a:triggers', 'What Are My Triggers?']], blocks: [
      ['p', 'Cravings, or urges to use a substance, are most often experienced early in treatment, but may persist for weeks, months, and sometimes even years after active use stops. Craving may feel intense and uncomfortable, but experiencing these feelings does not mean something is wrong or that you have made a mistake. Remember, craving happens as part of the process of your brain and body adjusting to not using substances.'],
      ['p', 'Cravings can be triggered by objects, events, sensations, and thoughts. One of the ways to reduce the frequency of craving episodes is to reduce your exposure to known triggers. Because craving will occur, it is important for you to spend some time identifying your triggers and building up your ability to make it through craving episodes. Triggers fall into two general categories: external and internal.'],
      ['p', '<b>External triggers</b> or context cues include things in the environment that remind you of using. This could include seeing the actual drug, being in a place where you typically used the drug, seeing people associated with drug use, or even the times of day when you used to use substances.'],
      ['p', '<b>Internal triggers</b> include physical sensations and signs such as feeling sick, a tightness in your stomach, tense muscles, fatigue, or a rising sense of anxiety throughout your body. Internal triggers also include thoughts and psychological cues such as frequent thoughts about how using substances felt good, remembering times you used substances in the past, planning how you would obtain your drug of choice, feeling emotionally overwhelmed, or thinking negative thoughts about yourself.'],
      ['p', 'Think about the trigger categories above: external/environmental and internal/thoughts/feelings. Ask yourself:'],
      ['ul', ['What areas are most strongly associated with your craving episodes?', 'What are your triggers?', 'Which of your triggers are harder to deal with? Which are easier?', 'Are there any triggers you can avoid altogether?', 'What can you do to reduce your exposure to these triggers?']],
      ['p', 'When you are ready, go to the activity “Make a Craving Plan” or “What Are My Triggers?” to create some plans and monitor your progress.']] },
    { id: 'm4', t: 'What to Do About Cravings', mins: 3, practice: [['a:craving-plan', 'Make a Craving Plan'], ['a:square-breathing', 'Square Breathing'], ['a:distract', 'My Distracting Activities'], ['a:support', 'Reaching for Social Support'], ['a:urge-surfing', 'Ride the Wave with Urge Surfing'], ['a:good-bad', 'Remembering the Good and the Bad']], blocks: [
      ['p', 'The simplest way to deal with cravings and urges is to try to avoid them in the first place by reducing your exposure to your triggers. But sometimes triggers cannot be avoided and you will need to find a way to cope with craving. Identifying coping strategies that work for you and making a plan to deal with craving (“Make a Craving Plan”) is an important support for your sobriety. Several coping strategies that others have found helpful are presented below:'],
      ['ol', ['<b>Pause and breathe.</b> Take a deep breath. Focus on the present moment. We’ll cover these types of skills in more depth later. For now, check out this brief, guided breath activity to get started: “Square Breathing.”', '<b>Get involved in a distracting activity.</b> Reading, doing a hobby, going to a movie, or exercising are good examples of distracting activities. Once you are interested in something else, you will find that the urges go away. Need help finding an activity? Check out “My Distracting Activities” and choose some you would like to try.', '<b>Talk it through.</b> Talk to friends or family members about craving when it occurs. Talking about cravings and urges can be very helpful in pinpointing its source. Talking about the craving can help to discharge the feeling and restore honesty to your relationship. Experiencing a craving is nothing to feel bad about. See “Reaching for Social Support.”', '<b>Urge surf.</b> Many people try to cope with their urges by gritting their teeth and toughing it out. Some cravings, especially when you first return to the environment where you used to use substances, are especially strong. When this happens, it can be useful to stay with the urge until it passes. This technique is called urge surfing. If you want to try it now, go to the “Ride the Wave with Urge Surfing” activity.', '<b>Challenge your memories.</b> When experiencing a craving, people tend to focus on the positive memories of using substances and to ignore the negative consequences. It can be helpful to remind yourself of the negative aspects of using as well as the positive benefits of not using when craving strikes. Reminding yourself of what you have to lose and that you won’t really feel better if you relapse can motivate you to resist the urge. See “Remembering the Good and the Bad.”']]] },
    { id: 'm5', t: 'Understanding and Identifying Triggers', mins: 3, practice: [['a:triggers', 'What Are My Triggers?'], ['a:track', 'Track My Triggers']], blocks: [
      ['p', 'Triggers are people, places, objects, feelings, and times that can cause cravings. Everyone has triggers. Some are obvious, some are subtle. Being aware of your triggers is an important step in maintaining control over your recovery.'],
      ['p', '<b>Consider the following example.</b> A person receives their paycheck at the end of each week. Every Friday night they go out with friends, party, and use substances. What might their triggers be? Their triggers could be:'],
      ['ul', ['Friday night', 'Certain friends who party', 'Evening/after work hours', 'A bar or club', 'Having money available']],
      ['p', 'Over time, the person’s brain has come to associate these triggers with substance use. Now, the presence of even one trigger can prompt thoughts, cravings, and movement toward using substances. This is called the <b>trigger → thought → craving → use</b> cycle, and it can feel overwhelming.'],
      ['p', 'Stopping the craving process is an important part of treatment that depends on three main activities:'],
      ['ol', ['<b>Identify your triggers</b> (reflect on what is associated with substance use for you)', '<b>Prevent exposure to triggers</b> whenever possible (e.g., the person in the example could decide not to go to the club)', '<b>Cope with triggers differently</b> than in the past (i.e., choose to do something that is not using substances)']],
      ['p', 'Remember: triggers affect your brain and cause cravings even if you’ve decided to stop. Changing your behavior and limiting exposure to triggers is essential to maintaining sobriety. Take some time to reflect and think about:'],
      ['ul', ['What are some of the strongest triggers for you?', 'What particular triggers might be a problem in the near future?', 'What strategies could you use to prevent exposure to or cope with these triggers?']]] }
  ];
  const lessonOf = id => LESSONS.find(x => x.id === id) || (id === 'urges-log' && window.CP_URGE_LESSON) || (window.CP_SKILL_PAGE && window.CP_SKILL_PAGE(id));
  /* Only these activities are shown for now. The other worksheets stay in ACTS and come back by adding their ids here. */
  const ENABLED = ['craving-plan', 'triggers', 'track'];
  const VIS = ACTS.filter(a => ENABLED.includes(a.id));
  const actOf = id => VIS.find(x => x.id === id);
  /* Activities come one step at a time: a step opens once the one before it has been saved. */
  const unlocked = id => VIS.some(a => a.id === id);   // every step is open: people can jump between the tabs freely
  const nextAct = id => { const i = VIS.findIndex(a => a.id === id); return VIS[i + 1] || null; };
  const linkOk = to => to.startsWith('l:') || (ENABLED.includes(to.slice(2)) && unlocked(to.slice(2)));

  /* ───────── game layer: XP, levels, streak, badges, daily challenge ───────── */
  const LEVELS = [[0, 'Seedling'], [60, 'Steady'], [140, 'Wave Rider'], [250, 'Anchor'], [400, 'Pathfinder'], [600, 'Trailblazer'], [850, 'Summit']];
  const lvInfo = x => { let i = 0; LEVELS.forEach((l, n) => { if (x >= l[0]) i = n; }); const cur = LEVELS[i][0], nxt = LEVELS[i + 1] ? LEVELS[i + 1][0] : null; return { i, name: LEVELS[i][1], cur, nxt, pct: nxt ? Math.round((x - cur) / (nxt - cur) * 100) : 100 }; };
  const types = () => new Set((S.notebook || []).map(e => e.type));
  const BADGES = [
    { id: 'first', n: 'First Step', d: 'Save any skill practice', ic: 'check', ok: () => (S.notebook || []).length >= 1 },
    { id: 'plan', n: 'Plan Maker', d: 'Make a craving plan', ic: 'target', ok: () => types().has('craving-plan') },
    { id: 'surf', hide: true, n: 'Wave Rider', d: 'Ride the wave', ic: 'wave', ok: () => types().has('urge-surfing') },
    { id: 'calm', hide: true, n: 'Calm Breather', d: 'Try square breathing', ic: 'wind', ok: () => types().has('square-breathing') },
    { id: 'reach', hide: true, n: 'Reaching Out', d: 'Plan your support', ic: 'phone', ok: () => types().has('support') },
    { id: 'explorer', hide: true, n: 'Explorer', d: 'Try 5 different skill practices', ic: 'compass', ok: () => types().size >= 5 },
    { id: 'habit', n: 'Habit Builder', d: 'Save 10 times', ic: 'book', ok: () => (S.notebook || []).length >= 10 },
    { id: 'streak3', n: '3-Day Streak', d: 'Practice 3 days in a row', ic: 'clock', ok: () => ((S.cpStreak || {}).n || 0) >= 3 },
    { id: 'all', n: 'All Three', d: 'Try every skill practice', ic: 'flag', ok: () => types().size >= VIS.length },
    { id: 'learn1', n: 'Curious Mind', d: 'Finish your first lesson', ic: 'eye', ok: () => Object.keys(S.lessonsRead || {}).length >= 1 },
    { id: 'learn5', n: 'Cravings Scholar', d: 'Finish all 5 lessons', ic: 'heart', ok: () => Object.keys(S.lessonsRead || {}).length >= LESSONS.length }
  ];
  const dayNum = () => Math.floor(new Date(today() + 'T12:00:00') / 864e5);
  const challenge = () => VIS[dayNum() % VIS.length];   // today's challenge pays double XP
  const MOTIVE = ['Great start', 'Nice, keep going', 'Halfway there', 'Almost there', 'Last step, you have got this'];
  const cheer = (i, n) => MOTIVE[Math.min(MOTIVE.length - 1, Math.round(i / Math.max(1, n - 1) * (MOTIVE.length - 1)))];
  function bumpStreak() {
    const s = S.cpStreak = S.cpStreak || { n: 0, last: null }, y = new Date(); y.setDate(y.getDate() - 1);
    if (s.last === today()) return; s.n = s.last === y.toISOString().slice(0, 10) ? s.n + 1 : 1; s.last = today();
  }
  /* XP for saving a NEW entry: 30 for a new activity, 15 for a repeat, +10 for finishing the guided part, x2 on the daily challenge, once per activity per day */
  function award(act) {
    const before = S.cpXP || 0, notes = [], day = (S.cpXPDay = S.cpXPDay || {});
    let gain = 0;
    if (day[act.id] !== today()) {
      const firstTime = !entries(act.id).length; gain = firstTime ? 30 : 15; notes.push(firstTime ? 'New skill practice +30' : 'Practice again +15');
      if (CP.guided) { gain += 10; notes.push('Guided practice +10'); }
      if (challenge().id === act.id) { gain *= 2; notes.push('Daily challenge ×2'); }
      day[act.id] = today();
    } else notes.push('Already earned XP for this today');
    bumpStreak(); S.cpXP = before + gain;
    return { before, after: S.cpXP, gain, notes, levelUp: lvInfo(S.cpXP).i > lvInfo(before).i, badges: [] };
  }
  function newBadges(r) {
    const have = (S.cpBadges = S.cpBadges || {});
    BADGES.forEach(b => { if (!b.hide && !have[b.id] && b.ok()) { have[b.id] = today(); r.badges.push(b); } });
  }

  const nb = () => (S.notebook = S.notebook || []);
  const drafts = () => (S.cpDrafts = S.cpDrafts || {});
  const fav = () => (S.cpFav = S.cpFav || {});
  const entries = id => nb().filter(e => e.type === id);
  const CP = { act: null, layer: null, picker: null, step: 0, a: {}, editId: null, intro: true, guided: false, reward: null, lesson: null, tab: 'act' };
  const fieldsOf = act => act.steps.flatMap(s => s.fields).filter(f => f.k);
  const blank = act => { const a = {}; fieldsOf(act).forEach(f => { a[f.k] = f.type === 'chips' ? (f.single ? '' : []) : f.type === 'scale' ? 0 : (f.def ? f.def() : ''); }); return a; };
  const fieldOf = k => fieldsOf(CP.act).find(f => f.k === k);
  const hasAny = a => fieldsOf(CP.act).some(f => { const v = a[f.k]; if (f.def && v === f.def()) return false; return Array.isArray(v) ? v.length : v; });

  const done = () => {   // the first activity saved each day counts as the day's activity
    if (S.focusDone !== today()) { S.focusDone = today(); S.activities = (S.activities || 0) + 1; earn(20, 'Activity: Managing Cravings'); S.lastAct = 'cravings'; return true; }
    return false;
  };

  /* ───────── guided breathing / surfing ───────── */
  let GT = null;
  const stopGuide = () => { if (GT) { clearInterval(GT.iv); GT = null; } };
  const guideHTML = f => `<div class="cp-guide"><div class="cp-orb" data-k="down"></div><b class="cp-gl">Ready when you are</b><small class="cp-gs">${f.note || ''}</small><button type="button" class="btn ghost cp-gb" data-act="cp-guide">Start</button></div>`;
  function runGuide(btn) {
    const f = CP.act.steps[CP.step].fields.find(x => x.type === 'guide'), box = btn.closest('.cp-guide'), orb = $('.cp-orb', box), gl = $('.cp-gl', box), gs = $('.cp-gs', box);
    if (GT) { stopGuide(); orb.dataset.k = 'down'; gl.textContent = 'Ready when you are'; gs.textContent = f.note || ''; btn.textContent = 'Start'; return; }
    let r = 0, p = 0, t = 0; btn.textContent = 'Stop';
    const secsOf = ph => f.scalable ? (parseInt(CP.a.len, 10) || 4) : ph[1];
    const show = () => { const [lab, , kind, hint] = f.phases[p], secs = secsOf(f.phases[p]); gl.textContent = lab; gs.textContent = (hint ? hint + ' · ' : '') + (secs - t) + (f.rounds > 1 ? ' · round ' + (r + 1) + ' of ' + f.rounds : ''); orb.style.transitionDuration = secs + 's'; if (kind !== 'hold') orb.dataset.k = kind; };
    GT = { iv: setInterval(() => {
      t++; if (t >= secsOf(f.phases[p])) { t = 0; p++; if (p >= f.phases.length) { p = 0; r++; } if (r >= (f.rounds || 1)) { stopGuide(); CP.guided = true; gl.textContent = 'Nicely done'; gs.textContent = 'Take a moment, then continue.'; btn.textContent = 'Again'; orb.dataset.k = 'down'; return; } }
      show();
    }, 1000) };
    show();
  }

  /* ───────── screens ───────── */
  const chips = (f, v) => { const list = f.opts.some(o => o.length > 26);   // long options read better as a list than as pills
    return `<div class="cp-chips${list ? ' list' : ''}">${f.opts.map(o => { const on = f.single ? v === o : v.includes(o); return `<button type="button" class="cp-chip${on ? ' on' : ''}" data-act="cp-chip" data-k="${f.k}" data-v="${esc(o)}" aria-pressed="${on}">${list ? `<i class="cp-tk">${ic('check', 12, 3.4)}</i>` : ''}<span>${esc(o)}</span></button>`; }).join('')}</div>`; };
  const lbl = f => (CP.act && f.q === CP.act.steps[CP.step].t) ? '' : `<span>${f.q}</span>`;
  const scale = (f, v) => `<div class="cp-scale" role="radiogroup">${f.labels.map((l, n) => `<button type="button" role="radio" aria-checked="${v === n + 1}" class="cp-sc${v === n + 1 ? ' on' : ''}" data-act="cp-scale" data-k="${f.k}" data-v="${n + 1}"><b>${n + 1}</b><small>${l}</small></button>`).join('')}</div>`;
  function fieldHTML(f) {
    if (f.type === 'guide') return guideHTML(f);
    if (f.type === 'info') return `<div class="cp-infob">${f.html}</div>`;
    if (f.type === 'res') return `<div class="cp-res">${f.html}</div>`;
    if (f.type === 'link') { const ls = f.links.filter(([to]) => linkOk(to)); if (!ls.length) return ''; return `<div class="cp-links">${f.label ? `<span>${f.label}</span>` : ''}${ls.map(([to, lab]) => `<button type="button" class="cp-link" data-act="cp-goto" data-to="${to}">${lab}${ic('chev', 14, 2.4)}</button>`).join('')}</div>`; }
    const v = CP.a[f.k];
    if (f.type === 'rng') { const set = v !== '', n = set ? v : Math.round((f.min + f.max) / 2); return `<div class="cp-fld">${lbl(f)}<div class="cp-rg${set ? ' set' : ''}"><input type="range" class="cp-rgi" data-k="${f.k}" min="${f.min}" max="${f.max}" step="1" value="${n}" aria-label="${esc(f.q)}"><output>${set ? n : 'Slide'}</output></div><div class="cp-rl"><small>${f.lo}</small><small>${f.hi}</small></div></div>`; }
    if (f.type === 'text') return `<label class="cp-fld">${lbl(f)}<textarea class="cp-in" rows="${f.rows || 2}" data-k="${f.k}" placeholder="${esc(f.ph || '')}">${esc(v)}</textarea></label>`;
    return `<div class="cp-fld">${lbl(f)}${f.type === 'chips' ? chips(f, v) : scale(f, v)}</div>`;
  }
  /* ───────── Make a Craving Plan: one page, choose 2 or 3 strategies, then say how ───────── */
  const STRATS = [
    { n: 'Pause and breathe', ic: 'wind', tone: 'g', sub: 'Practice “Square Breathing”', ph: 'e.g. When I feel a craving, I will breathe in for 4, hold for 4, out for 4. I can do this anywhere.' },
    { n: 'Get involved in a distracting activity', ic: 'run', tone: 'p', sub: 'Explore “My Distracting Activities”', ph: 'e.g. I will go for a short walk or play music. I will keep my headphones and a playlist ready.' },
    { n: 'Talk it through', ic: 'users', tone: 'b', sub: 'Reach for “Social Support”', ph: 'e.g. I will text Sam as soon as I notice an urge. I will keep their number at the top of my phone.' },
    { n: 'Urge surf', ic: 'wave', tone: 't', sub: 'Ride the Wave with “Urge Surfing”', ph: 'e.g. I will sit somewhere quiet, name the urge, and watch it rise and fall for a few minutes.' },
    { n: 'Challenge your thoughts', ic: 'bulb', tone: 'k', sub: 'Remember “the Good & the Bad”', ph: 'e.g. I will read my list of what I gain by staying sober and what using would cost me.' }
  ];
  const stratOf = n => STRATS.find(x => x.n === n);
  const selected = () => [1, 2, 3].map(k => CP.a['c' + k]).filter(Boolean);
  function toggleStrat(name) {
    const a = CP.a, i = [1, 2, 3].find(k => a['c' + k] === name);
    if (i) { for (let k = i; k < 3; k++) { a['c' + k] = a['c' + (k + 1)]; a['n' + k] = a['n' + (k + 1)]; } a.c3 = ''; a.n3 = ''; }
    else { const e = [1, 2, 3].find(k => !a['c' + k]); if (!e) return toast('You can choose up to 3'); a['c' + e] = name; }
  }
  const PLAN_ART = '<svg class="cpl-art" viewBox="0 0 200 130" aria-hidden="true" preserveAspectRatio="xMaxYMax slice"><path d="M0 100c30-34 62-34 92-10s60 22 108-14v54H0z" fill="rgba(255,255,255,.35)"/><path d="M60 130c0-34 8-58 30-78 4 26 0 54-30 78z" fill="#8ED0A5"/><path d="M96 130c-6-30 2-58 28-84 6 28 0 60-28 84z" fill="#6DBB8C"/><path d="M150 130c-4-24 2-46 22-64 4 22 0 46-22 64z" fill="#8ED0A5"/><circle cx="170" cy="24" r="9" fill="rgba(255,255,255,.7)"/></svg>';
  const backBtn = () => { const i = VIS.findIndex(a => a.id === CP.act.id); return i > 0 ? `<button class="btn ghost" data-act="cp-prevact">Back</button>` : `<button class="btn ghost" data-act="cp-cancel-ask">Cancel</button>`; };
  const saveLabel = () => nextAct(CP.act.id) ? 'Continue' : 'Save and Finish';
  const STEPNAME_ = { 'craving-plan': 'Craving plan', triggers: 'Triggers', track: 'Track' };
  const stepBar = () => `<div class="cpt" role="tablist" aria-label="Steps">${VIS.map((a, n) => { const dr = drafts()[a.id], live = CP.act && CP.act.id === a.id ? CP.a : (dr && dr.a), d = nb().slice(S.cpBase || 0).some(e => e.type === a.id) || !!(live && fieldsOf(a).some(f => { const v = live[f.k]; if (f.def && v === f.def()) return false; return Array.isArray(v) ? v.length : v; })), cur = CP.act && CP.act.id === a.id, ok = unlocked(a.id);
    return `<button type="button" class="cpt-s${d ? ' done' : ''}${cur ? ' cur' : ''}${ok ? '' : ' lock'}" role="tab" aria-selected="${cur}" data-act="cp-tab" data-id="${a.id}"${ok ? '' : ' disabled'}><i></i><b>${STEPNAME_[a.id] || a.t}</b></button>`; }).join('')}</div>`;
  const refreshBar = () => { try { const bar = document.querySelector('.cp-layer .cpt'); if (!bar || !CP.act) return; const tmp = document.createElement('div'); tmp.innerHTML = stepBar(); const nb2 = tmp.firstElementChild; if (nb2 && nb2.innerHTML !== bar.innerHTML) bar.innerHTML = nb2.innerHTML; } catch (e) { } };
  ['click', 'input', 'change'].forEach(ev => document.addEventListener(ev, () => setTimeout(refreshBar, 60), true));
  function switchAct(act) {
    if (CP.act && hasAny(CP.a) && !CP.reward) draft();
    CP.lesson = null; CP.act = act; CP.a = blank(act); CP.step = 0; CP.editId = null; CP.intro = false; CP.guided = false; CP.reward = null;
    const d = drafts()[act.id], e = entries(act.id).slice().pop();
    if (d) { Object.assign(CP.a, d.a); CP.editId = d.editId || null; } else if (e) { Object.assign(CP.a, JSON.parse(JSON.stringify(e.a))); CP.editId = e.id; }
    const t = $('.fh-t', CP.layer); if (t) t.textContent = act.t;
    paint(body()); CP.layer.scrollTop = 0;
  }
  function planHTML() {
    const a = CP.a, sel = selected(), n = sel.length, done = entries('craving-plan').length, idx = VIS.findIndex(x => x.id === 'craving-plan');
    return `<div class="cp-wrap cpl">${stepBar()}
      <div class="cpl-hero">${PLAN_ART}<h2>Make a Craving Plan</h2><p>Pick a few coping strategies and write how you will use each one when a craving hits.</p>
        <div class="cpl-meta"><span>${ic('clock', 16, 1.8)}5–10 minutes</span><span>${ic('book', 16, 1.8)}Saved in your Journaling</span></div></div>
      <section class="cpl-sec"><div class="cpl-sh"><span class="cpl-n">1</span><div><b>Choose 2 or 3 coping strategies</b><small>Pick the ones you want in your plan.</small></div></div>
      <div class="cpl-grid">${STRATS.map(x => { const on = sel.includes(x.n); return `<button type="button" class="cpl-s ${x.tone}${on ? ' on' : ''}" data-act="cp-strat" data-s="${esc(x.n)}" aria-pressed="${on}"><span class="cpl-ck">${ic('check', 12, 3.4)}</span><span class="cpl-ic">${ic(x.ic, 22, 1.7)}</span><b>${x.n}</b><small>${x.sub}</small></button>`; }).join('')}</div></section>
      <section class="cpl-sec"><div class="cpl-sh"><span class="cpl-n">2</span><div><b>Build your craving plan</b><small>Name it, then say how you will do each one.</small></div></div>
      <label class="cp-fld cpl-name"><span>Name for my plan</span><span class="cpl-nw">${ic('pencil', 18, 1.8)}<textarea class="cp-in" rows="1" data-k="name" placeholder="e.g. My evening plan">${esc(a.name)}</textarea></span></label>
      ${sel.length ? sel.map((nm, j) => { const x = stratOf(nm); return `<div class="cpl-c ${x.tone}"><div class="cpl-ch"><span class="cpl-ic">${ic(x.ic, 20, 1.7)}</span><div><b>${x.n}</b></div></div><label class="cp-fld"><span>What do I need to do to make this happen?</span><textarea class="cp-in" rows="3" data-k="n${j + 1}" placeholder="${esc(x.ph)}">${esc(a['n' + (j + 1)])}</textarea></label></div>`; }).join('') : `<div class="cpl-empty"><span>${ic('plus', 20, 2)}</span>Choose a strategy above and it will appear here.</div>`}</section>
      <div class="cp-nav cpl-nav">${backBtn()}<button class="btn cpl-save" data-act="cp-save">${saveLabel()}</button></div></div>`;
  }
  /* one-page layout (same style as the craving plan): hero, then one card per section */
  function pageHTML(act) {
    const idx = VIS.findIndex(x => x.id === act.id);
    return `<div class="cp-wrap cpl">${stepBar()}
      <div class="cpl-hero ${act.tone || 'b'}">${PLAN_ART}<h2>${act.t}</h2><p>${act.intro}</p>
        <div class="cpl-meta"><span>${ic('clock', 16, 1.8)}About ${act.mins} minutes</span><span>${ic('book', 16, 1.8)}Saved in your Journaling</span></div></div>
      ${act.steps.map((st, n) => `<section class="cpl-sec"><div class="cpl-sh"><span class="cpl-n">${n + 1}</span><div><b>${st.t}</b><small>${st.d}</small></div></div>${st.fields.map(fieldHTML).join('')}${st.info ? `<p class="cp-note cp-info">${st.info}</p>` : ''}</section>`).join('')}
      <div class="cp-nav cpl-nav">${backBtn()}<button class="btn cpl-save" data-act="cp-save">${saveLabel()}</button></div></div>`;
  }
  function body() {
    const act = CP.act, i = CP.step;
    if (CP.intro) {
      const saved = entries(act.id).slice().reverse(), hasDraft = !!drafts()[act.id];
      const isCh = challenge().id === act.id, hasG = act.steps.some(s => s.fields.some(f => f.type === 'guide')), base = (saved.length ? 15 : 30) * (isCh ? 2 : 1);
      const idx = VIS.findIndex(x => x.id === act.id), cta = hasDraft ? ['cp-continue', 'Pick up where I left off', 'cp-new', 'Start over'] : saved.length ? ['cp-edit', 'Edit my latest', 'cp-new', 'Make a new one'] : ['cp-begin', 'Begin', '', ''];
      return `<div class="cp-wrap cpl cpl-intro"><div class="cpl-hero ${act.tone || ''}">${PLAN_ART}<h2>${act.t}</h2><p>${BLURB[act.id] || act.intro}</p>
          <div class="cpl-meta"><span>${ic('clock', 16, 1.8)}About ${act.mins} minutes</span><span>${ic('book', 16, 1.8)}Saved in your Journaling</span></div></div>
        <div class="cpd-act"><button class="btn" data-act="${cta[0]}">${cta[1]}</button>${cta[2] ? `<button class="btn ghost" data-act="${cta[2]}">${cta[3]}</button>` : ''}</div>
        ${saved.length ? `<h3 class="cpl-h cpl-hh">Saved in your Journaling</h3><div class="cpl-ents">${saved.slice(0, 5).map(e => `<button class="cpl-ent" data-act="cp-entry" data-id="${e.id}"><span class="cpl-eic">${ic(act.ic, 20, 1.7)}</span><span class="cpl-et"><b>${fmtD(e.date)}</b><small>${esc(preview(act, e.a)) || 'Saved entry'}</small></span>${ic('chev', 16, 2.2)}</button>`).join('')}</div>` : ''}</div>`;
    }
    if (act.custom === 'plan') return planHTML();
    if (act.custom === 'page') return pageHTML(act);   // one-page layout for the craving plan
    const s = act.steps[i], last = i === act.steps.length - 1;
    return `<div class="cp-wrap"><div class="cp-seg" role="progressbar" aria-valuemin="1" aria-valuemax="${act.steps.length}" aria-valuenow="${i + 1}">${act.steps.map((_, n) => `<i class="${n < i ? 'done' : n === i ? 'on' : ''}"></i>`).join('')}</div>
      <small class="cp-eye">Step ${i + 1} of ${act.steps.length} · <span class="cp-cheer">${cheer(i, act.steps.length)}</span></small><h2>${s.t}</h2><p class="cp-sub">${s.d}</p>${s.fields.map(fieldHTML).join('')}${s.info ? `<p class="cp-note cp-info">${s.info}</p>` : ''}
      <div class="cp-nav">${i > 0 ? `<button class="btn ghost" data-act="cp-back">Back</button>` : ''}<button class="btn" data-act="${last ? 'cp-save' : 'cp-next'}">${last ? (CP.editId ? 'Save changes' : 'Save to Journaling') : 'Continue'}</button></div>
      </div>`;
  }
  const preview = (act, a) => { const v = fieldsOf(act).filter(f => !f.def && f.type !== 'rng').map(f => a[f.k]).find(x => Array.isArray(x) ? x.length : (typeof x === 'string' && x.trim())); const t = Array.isArray(v) ? v.join(', ') : (v || ''); return t.length > 44 ? t.slice(0, 42) + '…' : t; };
  function summary(act, a) {
    return fieldsOf(act).map(f => {
      const v = a[f.k]; if (Array.isArray(v) ? !v.length : !v) return '';
      const val = f.type === 'scale' ? `${v} · ${f.labels[v - 1]}` : f.type === 'rng' ? `${v} out of ${f.max}` : Array.isArray(v) ? v : String(v);
      return `<small>${f.q}</small>` + (Array.isArray(val) ? `<ul class="cp-g">${val.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p class="cp-g">${esc(val)}</p>`);
    }).join('');
  }
  function rewardHTML() {
    const r = CP.reward; if (!r || !SHOW_GAME_UI) return '';
    const L = lvInfo(r.after), start = lvInfo(r.before).i === L.i ? lvInfo(r.before).pct : 0;
    return `<div class="cq-reward"><b class="cq-gain" data-to="${r.gain}">+0 XP</b><small class="cq-notes">${r.notes.join(' · ')}</small>
      <div class="cq-bar"><i style="width:${start}%" data-to="${L.pct}"></i></div>
      <small class="cq-lvl">Level ${L.i + 1} · ${L.name} · ${L.nxt ? (L.nxt - r.after) + ' XP to next level' : 'Top level reached'}</small>
      ${r.levelUp ? `<div class="cq-up">Level up! You are now a ${L.name}.</div>` : ''}
      ${r.badges.map(b => `<div class="cq-newb"><span>${ic(b.ic, 24, 1.8)}</span><div><b>New badge: ${b.n}</b><small>${b.d}</small></div></div>`).join('')}</div>`;
  }
  function celebrate() {
    const r = CP.reward; if (!r || !SHOW_GAME_UI) return;
    const g = $('.cq-gain', CP.layer); if (g) countUp(g, r.gain, 900, 0, v => '+' + Math.round(v) + ' XP');
    const bar = $('.cq-bar i', CP.layer); if (bar) setTimeout(() => { bar.style.width = bar.dataset.to + '%'; }, 120);
    if (r.gain > 0 || r.badges.length) confetti();
  }
  const savedScreen = first => `<div class="cp-wrap cps-saved"><span class="cp-tick">${ic('check', 34, 2.8)}</span><h2>Saved to Journaling</h2>
    <p class="cp-sub">${CP.reward ? 'Nice work. You can come back to change or repeat it any time.' : 'Your changes are saved.'}</p>${rewardHTML()}
    <div class="cp-card"><div class="cp-ch"><span class="cp-chi">${ic(CP.act.ic, 20, 1.7)}</span><div><small class="cp-cs">Saved to Journaling</small><b>${CP.act.t}</b></div></div>${summary(CP.act, CP.a)}</div>
    ${nextAct(CP.act.id) ? `<button class="btn" data-act="cp-nextact" data-id="${nextAct(CP.act.id).id}">Next: ${nextAct(CP.act.id).t}</button><button class="btn ghost" data-act="cp-done">Back to home</button>` : `<button class="btn" data-act="cp-done">Back to home</button>${CP.act.id === 'track' ? '<button class="btn ghost" data-act="cp-new">Add another entry</button>' : ''}`}<button class="btn ghost" data-act="cp-edit">Edit</button></div>`;
  function paint(html) { stopGuide(); const b = $('.cp-body', CP.layer); b.innerHTML = html; CP.layer.scrollTop = 0; b.scrollTop = 0; }
  const draft = () => { drafts()[CP.act.id] = { step: CP.step, a: CP.a, editId: CP.editId }; save(); };

  /* ───────── lessons ───────── */
  function lessonListHTML() {
    const read = S.lessonsRead || {};
    return `<h2>Short lessons</h2><p class="cp-sub">Each takes about 3 minutes. Finish one to earn 20 XP, then put it into practice.</p>${LESSONS.map((l, n) => `<div class="cp-row${read[l.id] ? ' done' : ''}"><button class="cp-rmain" data-act="cp-lesson" data-id="${l.id}"><span class="cp-ric">${ic('book', 22, 1.7)}${read[l.id] ? `<i class="cp-ok">${ic('check', 11, 3.2)}</i>` : ''}</span><span class="cp-rtx"><small>Lesson ${n + 1} · ${l.mins} min${read[l.id] ? ' · Read' : ' · 20 XP'}</small><b>${l.t}</b></span>${ic('chev', 16, 2.2)}</button></div>`).join('')}`;
  }
  const FEEL_IC = ['<path d="M3 12h4l2-5 4 10 2-5h6"/>', '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>', '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2M9 9.5h.01M15 9.5h.01"/>', '<path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'];
  const blockHTML = b => b[0] === 'h' ? `<h3 class="cp-h3${b[2] ? ' cp-sh' : ''}">${b[1]}</h3>` : b[2] === 'feel' ? `<ul class="cp-steps cp-feel">${b[1].map((x, n) => { const k = x.indexOf(': '), I = FEEL_IC[n % 4]; return `<li><span class="cp-sn">${SVG(I, 22)}</span><span class="cp-st"><b>${x.slice(0, k)}</b>${x.slice(k + 2)}</span></li>`; }).join('')}</ul>` : b[2] === 'steps' ? `<ol class="cp-steps">${b[1].map((x, n) => { const k = x.indexOf(': '); return `<li><span class="cp-sn">${n + 1}</span><span class="cp-st"><b>${k > 0 ? x.slice(0, k) : 'Step ' + (n + 1)}</b>${k > 0 ? x.slice(k + 2) : x}</span></li>`; }).join('')}</ol>` : b[0] === 'ul' || b[0] === 'ol' ? `<${b[0]} class="cp-ls">${b[1].map(x => `<li>${x}</li>`).join('')}</${b[0]}>` : `<p class="cp-lp">${b[1]}</p>`;
  const practiceHTML = l => { const pr = l.practice.filter(([to]) => linkOk(to)); return !pr.length ? '' : `<div class="cp-links"><span>Put it into practice</span>${pr.map(([to, lab]) => `<button type="button" class="cp-link" data-act="cp-goto" data-to="${to}">${lab}${ic('chev', 14, 2.4)}</button>`).join('')}</div>`; };
  function lessonBody() {
    const l = CP.lesson, n = LESSONS.indexOf(l) + 1, read = (S.lessonsRead || {})[l.id];
    return `<div class="cp-wrap"><small class="cp-eye">Lesson ${n} of ${LESSONS.length} · about ${l.mins} minutes</small><h2>${l.t}</h2>
      <div class="cp-pills"><span class="cp-xpill">${read ? '✓ Read' : '★ 20 XP'}</span></div>${l.blocks.map(blockHTML).join('')}${practiceHTML(l)}
      <button class="btn" data-act="cp-lfinish">${read ? 'Done' : 'Finish lesson'}</button></div>`;
  }
  function openLesson(l) {
    CP.lesson = l; CP.reward = null;
    CP.layer = pushLayer(`${mdHead(l.t)}<div class="layer-body md-body cp-body"></div>`, 'md-layer cp-layer'); paint(lessonBody());
  }
  function finishLesson() {
    const l = CP.lesson, rd = (S.lessonsRead = S.lessonsRead || {});
    if (rd[l.id]) { popLayer(CP.layer); return; }
    const before = S.cpXP || 0; rd[l.id] = today(); bumpStreak(); S.cpXP = before + 20;
    CP.reward = { before, after: S.cpXP, gain: 20, notes: ['Lesson finished +20'], levelUp: lvInfo(S.cpXP).i > lvInfo(before).i, badges: [] }; newBadges(CP.reward); save();
    paint(`<div class="cp-wrap"><span class="cp-tick">${ic('check', 34, 2.8)}</span><h2>Lesson complete</h2><p class="cp-sub">Nice work. Now try it out.</p>${rewardHTML()}${practiceHTML(l)}<button class="btn" data-act="cp-done">Done</button></div>`);
    celebrate(); repaintPicker();
  }

  /* ───────── read-first intro: Start Now shows the 5 modules, then "Let's start" opens the activities ───────── */
  const INTRO = { opened: {}, layer: null, sheet: null };
  const SHORT = { m1: ['What they look like', 'In your body, thoughts and feelings'], m2: ['What they look like', 'In your body, thoughts and feelings'], m3: ['Finding your triggers', 'Spot what sets them off'], m4: ['What to do about them', 'Five ways to ride out an urge'], m5: ['The trigger cycle', 'How it works and how to break it'] };
  const MICON = { m1: 'eye', m2: 'eye', m3: 'target', m4: 'shield', m5: 'pulse' };
  const WAVES = '<svg class="cpi-art" viewBox="0 0 320 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 52c40-30 80-30 120 0s80 30 120 0 60-22 80-8v46H0z" fill="rgba(255,255,255,.14)"/><path d="M0 68c45-26 85-26 125 0s75 24 115 0 55-16 80-4v26H0z" fill="rgba(255,255,255,.2)"/></svg>';
  const isOpt1 = () => !['2', '3'].includes(document.documentElement.dataset.opt);
  const VDESC = { m1: 'Notice how a craving shows up in your body, thoughts and feelings.', m2: 'Notice how a craving shows up in your body, thoughts and feelings.', m3: 'Learn what sets off a craving, so you can stay in control.', m4: 'Five simple ways to ride out an urge until it passes.', m5: 'See how the trigger cycle works and how to break it.' };
  const VCOL = ['#E3B66F', '#97B39A', '#7BA0CB', '#C79A94', '#A89BD0'];
  const VART = '<svg viewBox="0 0 220 140" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="M110 28C92 22 70 22 54 28v86c16-6 38-6 56 0V28z" fill="#fff"/><path d="M110 28c18-6 40-6 56 0v86c-16-6-38-6-56 0V28z" fill="#fff"/><path d="M110 28v86" stroke="#D7E3D8" stroke-width="2"/><g stroke="#97B39A" stroke-width="7" stroke-linecap="round" fill="none"><path d="M68 44c10-4 22-4 30 0"/><path d="M68 62c10-4 22-4 30 0"/><path d="M68 80c10-4 18-4 24 0"/></g><circle cx="138" cy="72" r="22" fill="#E3B66F"/><path d="M142 58l-12 17h9l-4 14 14-19h-9z" fill="#fff"/><path d="M152 26h14v28l-7-6-7 6z" fill="#B0604F"/></svg>';
  const SVG = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 22}" height="${w || 22}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I_HEAD = '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 15.5a1.5 1.5 0 0 1 1.5-1.5H7v5H5.5A1.5 1.5 0 0 1 4 17.5z"/><path d="M20 15.5a1.5 1.5 0 0 0-1.5-1.5H17v5h1.5a1.5 1.5 0 0 0 1.5-1.5z"/>';
  const I_VID = '<rect x="3" y="6.5" width="12.5" height="11" rx="2.5"/><path d="M15.5 10.5l5-2.5v8l-5-2.5z"/>';
  const FTINT = [['#DDEBDF', '#3F6B4E'], ['#F4DCD8', '#A4453B'], ['#E1E9F5', '#3B6794'], ['#F6E8C9', '#8A5E14'], ['#E8E2F5', '#5B47B8']];
  function lessonsHTML2() {   // always the same lesson on top; Completed chip once it is done
    const ls = LESSONS, cur = ls[0], dn0 = !!INTRO.opened[cur.id];
    const others = ls.map((l, k) => ({ l, k })).filter(x => x.l.id !== cur.id).reverse();
    const card = `<div class="cpf-card"><div class="cpf-art ph"><img src="assets/${LPHOTO[cur.id] || 'onb-1.jpg'}" alt="">${dn0 ? `<em class="cpf-chip ok">${SVG('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 15)}Completed</em>` : ''}</div><div class="cpf-body"><h4>${cur.t}</h4><p>${VDESC[cur.id] || SHORT[cur.id][1]}</p><div class="cpf-act"><button class="btn cpf-start" data-act="cp-itopic" data-id="${cur.id}">${dn0 ? 'View again' : 'Start'}</button><button type="button" class="cpf-ic" data-act="cp-media" data-k="audio" data-id="${cur.id}" aria-label="Audio">${SVG(I_HEAD)}</button><button type="button" class="cpf-ic" data-act="cp-media" data-k="video" data-id="${cur.id}" aria-label="Video">${SVG(I_VID)}</button></div></div></div>`;
    const list = others.length ? `<h3 class="cpv-h">Previous Lessons</h3><div class="cpf-list">${others.map((x, pi) => { const t = FTINT[x.k % FTINT.length], dn = !!INTRO.opened[x.l.id] || pi > 0; return `<button type="button" class="cpf-row" data-act="cp-itopic" data-id="${x.l.id}"><span class="cpf-i" style="background:${t[0]};color:${t[1]}">${ic(MICON[x.l.id], 24, 1.8)}</span><span class="cpf-t"><b>${x.l.t}</b><em class="cpf-chip ${dn ? 'ok' : 'pd'}">${dn ? SVG('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 15) + 'Done' : SVG('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', 15) + 'Pending'}</em></span><span class="cpv-go">${ic('chev', 16, 2.2)}</span></button>`; }).join('')}</div>` : '';
    const skip = '';
    return `<div class="cp-wrap cpv cpf"><h1 class="cpv-title">Cravings</h1><h3 class="cpv-h">Today’s Lesson</h3>${card}${list}${skip}</div>`;
  }
  function lessonsHTML() {
    const ls = LESSONS, idx = ls.findIndex(l => !INTRO.opened[l.id]), allDone = idx < 0, cur = allDone ? null : ls[idx];
    const prev = ls.map((l, k) => ({ l, k })).filter(x => INTRO.opened[x.l.id] && (!cur || x.l.id !== cur.id)).reverse();
    const head = allDone
      ? `<h3 class="cpv-h">Next up</h3><div class="cpv-card"><div class="cpv-art ph"><img src="assets/onb-5.jpg" alt=""></div><div class="cpv-body"><small>Activity</small><h4>Make a Craving Plan</h4><p>Pick a few coping strategies and write how you will use each one.</p><button class="btn cpv-start" data-act="cp-istart">Start</button></div></div>`
      : `<h3 class="cpv-h">Today’s Lesson</h3><div class="cpv-card"><div class="cpv-art ph"><img src="assets/${LPHOTO[cur.id] || 'onb-1.jpg'}" alt=""></div><div class="cpv-body"><small>Lesson ${idx + 1}</small><h4>${cur.t}</h4><p>${VDESC[cur.id] || SHORT[cur.id][1]}</p><div class="cpv-media"><button type="button" class="cpv-pill" data-act="cp-media" data-k="audio" data-id="${cur.id}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 15.5a1.5 1.5 0 0 1 1.5-1.5H7v5H5.5A1.5 1.5 0 0 1 4 17.5z"/><path d="M20 15.5a1.5 1.5 0 0 0-1.5-1.5H17v5h1.5a1.5 1.5 0 0 0 1.5-1.5z"/></svg>Audio</button><button type="button" class="cpv-pill" data-act="cp-media" data-k="video" data-id="${cur.id}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6.5" width="12.5" height="11" rx="2.5"/><path d="M15.5 10.5l5-2.5v8l-5-2.5z"/></svg>Video</button></div><button class="btn cpv-start" data-act="cp-itopic" data-id="${cur.id}">Start</button></div></div>`;
    const list = prev.length ? `<h3 class="cpv-h">Previous Lessons</h3><div class="cpv-list">${prev.map(x => `<button type="button" class="cpv-row" data-act="cp-itopic" data-id="${x.l.id}"><span class="cpv-n" style="background:${VCOL[x.k % VCOL.length]}">${x.k + 1}</span><span class="cpv-t"><b>${x.l.t}</b><small>Lesson ${x.k + 1}</small></span><span class="cpv-go">${ic('chev', 16, 2.2)}</span></button>`).join('')}</div>` : '';
    const skip = allDone ? '' : `<button type="button" class="cpv-skip" data-act="cp-istart">Go to Make a Craving Plan</button>`;
    return `<div class="cp-wrap cpv"><h1 class="cpv-title">Cravings</h1>${head}${list}${skip}</div>`;
  }
  function introHTML() {
    if (document.documentElement.dataset.opt === '4') return lessonsHTML2();
    if (isOpt1()) return lessonsHTML();
    const n = LESSONS.length, got = LESSONS.filter(l => INTRO.opened[l.id]).length;
    return `<div class="cp-wrap cpi"><div class="cpi-hero"><span class="cpi-wave">${ic('wave', 24, 1.8)}</span><h2>Understand cravings first</h2>${WAVES}</div>
      <div class="cpi-list">${LESSONS.map((l, k) => `<div class="cpi-item${INTRO.exp === l.id ? ' open' : ''}"><button class="cpi-card cpi-t${k}${INTRO.opened[l.id] ? ' done' : ''}" data-act="cp-itopic" data-id="${l.id}" aria-expanded="${INTRO.exp === l.id}"><span class="cpi-num">${ic(MICON[l.id], 22, 1.8)}${INTRO.opened[l.id] ? `<i class="cpi-ok">${ic('check', 11, 3.4)}</i>` : ''}</span><span class="cpi-tx"><b>${SHORT[l.id][0]}</b><small>${SHORT[l.id][1]}</small></span><span class="cpi-go">${ic('chev', 16, 2.2)}</span></button><div class="cpi-panel"><div class="cpi-panel-in"><div class="cpi-body">${l.blocks.map(blockHTML).join('')}</div><button class="btn cpi-got${INTRO.opened[l.id] ? ' ok' : ''}" data-act="cp-iacc-done" data-id="${l.id}">${INTRO.opened[l.id] ? 'Marked as done' : 'Got it'}</button></div></div></div>`).join('')}</div>
      <div class="cpi-cta"><button class="btn cp-go" data-act="cp-istart">Let’s start</button></div></div>`;
  }
  const introPaint = () => { const b = $('.cp-body', INTRO.layer); const k = INTRO.layer.scrollTop; b.innerHTML = introHTML(); INTRO.layer.classList.toggle('cpv-on', isOpt1()); INTRO.layer.scrollTop = k; };
  function openIntro() {
    INTRO.opened = Object.assign({}, S.cpOpened || {}); INTRO.layer = pushLayer(`${mdHead('')}<div class="layer-body md-body cp-body"></div>`, 'md-layer cp-layer cpi-layer'); const sp = $('.md-sp', INTRO.layer); if (sp) sp.outerHTML = `<span class="cpi-media"><button type="button" class="cpi-mb" data-act="cp-media" data-k="audio" aria-label="Listen"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 15.5a1.5 1.5 0 0 1 1.5-1.5H7v5H5.5A1.5 1.5 0 0 1 4 17.5z"/><path d="M20 15.5a1.5 1.5 0 0 0-1.5-1.5H17v5h1.5a1.5 1.5 0 0 0 1.5-1.5z"/></svg></button><button type="button" class="cpi-mb" data-act="cp-media" data-k="video" aria-label="Watch"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6.5" width="12.5" height="11" rx="2.5"/><path d="M15.5 10.5l5-2.5v8l-5-2.5z"/></svg></button></span>`; introPaint();
  }
  function closeTopic() { const sh = INTRO.sheet; if (!sh) return; INTRO.sheet = null; sh.classList.remove('in'); setTimeout(() => sh.remove(), 280); }
  const isFinalOpt = () => document.documentElement.dataset.opt === '4';
  const finalBody = (l, extra) => { extra = extra || ''; if (!isFinalOpt() || l.blocks.length < 2) return l.blocks.map(blockHTML).join('') + extra; return blockHTML(l.blocks[0]) + `<div class="cps-rest" hidden>${l.blocks.slice(1).map(blockHTML).join('')}${extra}</div><button type="button" class="cps-more" data-act="cp-more">Read more</button>`; };
  const TICK = '<svg class="cps-tick" viewBox="0 0 28 28" width="26" height="26"><circle class="cps-tc" cx="14" cy="14" r="11" fill="none" stroke="#fff" stroke-width="2.4"/><path class="cps-tp" d="M8.5 14.5l3.8 3.8 7.2-8" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const LPHOTO = { m1: 'onb-3.jpg', m2: 'onb-2.jpg', m3: 'onb-4.jpg', m4: 'onb-1.jpg', m5: 'onb-7.jpg' };
  /* ---- Audio + Video lesson pages: the lesson text is read aloud (speech synthesis) ---- */
  const plain = h => String(h).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const segsOf = l => { const out = []; l.blocks.forEach(b => { if (b[0] === 'ul' || b[0] === 'ol') b[1].forEach(x => out.push(plain(x))); else if (b[0] === 'h') out.push(plain(b[1])); else plain(b[1]).split(/(?<=[.!?])\s+/).forEach(x => { if (x) out.push(x); }); }); return out.filter(Boolean); };
  const I_PLAY = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>', I_PAUSE = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>', I_REPLAY = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/></svg>';
  function makePlayer(segs, ui) {
    const syn = window.speechSynthesis, can = !!(syn && typeof SpeechSynthesisUtterance !== 'undefined');
    let i = -1, playing = false, tok = 0, timer = null, finished = false;
    const stopAll = () => { tok++; clearTimeout(timer); if (can) { try { syn.cancel(); } catch (e) { } } };
    const next = () => { if (i + 1 >= segs.length) { playing = false; finished = true; ui.done(); return; } speak(i + 1); };
    const wait = (k, my) => { clearTimeout(timer); timer = setTimeout(() => { if (playing && tok === my) next(); }, Math.max(1200, segs[k].split(' ').length * 380)); };
    function speak(k) {
      i = k; stopAll(); const my = tok; ui.seg(k, segs.length);
      const est = Math.max(1200, segs[k].split(' ').length * 380), t0 = Date.now();
      const after = () => { if (!(playing && tok === my)) return; const el = Date.now() - t0; if (el < est * .4) { clearTimeout(timer); timer = setTimeout(() => { if (playing && tok === my) next(); }, est - el); } else next(); };   // no voice available: keep a reading pace
      if (can) { try { const u = new SpeechSynthesisUtterance(segs[k]); u.lang = 'en-US'; u.rate = .95; u.onend = after; u.onerror = after; syn.speak(u); } catch (e) { wait(k, my); } } else wait(k, my);
    }
    return {
      play() { playing = true; finished = false; ui.state(true); speak(i < 0 || i >= segs.length - 1 && finished ? 0 : Math.max(i, 0)); },
      pause() { playing = false; stopAll(); ui.state(false); },
      toggle() { if (playing) this.pause(); else { if (finished || i >= segs.length) i = -1; this.play(); } },
      seek(k) { playing = true; finished = false; ui.state(true); speak(k); },
      destroy() { playing = false; stopAll(); }
    };
  }
  function openMedia(kind, id) {
    const l = lessonOf(id); if (!l) return; if (kind === 'audio') return openLessonPage(l, true);
    const segs = segsOf(l), isA = false, photo = LPHOTO[l.id] || 'onb-1.jpg';
    const ctl = `<div class="cpm-ctl"><button type="button" class="cpm-pp" data-act="cpm-toggle" aria-label="Play or pause">${I_PLAY}</button><div class="cpm-bar"><i></i></div><span class="cpm-n">1 / ${segs.length}</span></div>`;
    const tx = `<div class="cpm-text">${segs.map((t, k) => `<span class="cpm-s" data-act="cpm-seek" data-i="${k}">${esc(t)} </span>`).join('')}</div>`;
    const html = isA
      ? `${mdHead('')}<div class="layer-body md-body cp-body"><div class="cp-wrap cpm"><div class="cpm-art"><img src="assets/${photo}" alt=""><span class="cpm-badge">${SVG(I_HEAD, 16)}Audio lesson</span></div><h1 class="cpp-t">${l.t}</h1><p class="cpm-hint">Press play and just listen. The line being read is highlighted.</p>${tx}</div></div><div class="cpm-foot">${ctl}</div>`
      : `${mdHead('')}<div class="layer-body md-body cp-body"><div class="cp-wrap cpm"><div class="cpm-vid"><img src="assets/${photo}" alt=""><div class="cpm-cap"><span></span></div><span class="cpm-badge">${SVG(I_VID, 16)}Video lesson</span></div>${ctl}<h1 class="cpp-t">${l.t}</h1><p class="cpm-hint">The video explains this lesson. Tap any line below to jump to it.</p>${tx}</div></div>`;
    const lay = pushLayer(html, 'md-layer cp-layer cpm-layer ' + (isA ? 'cpm-audio' : 'cpm-video'));
    const pp = $('.cpm-pp', lay), bar = $('.cpm-bar i', lay), nn = $('.cpm-n', lay), cap = $('.cpm-cap span', lay), spans = $$('.cpm-s', lay), vid = $('.cpm-vid', lay);
    const pl = lay._pl = makePlayer(segs, {
      state: on => { pp.innerHTML = on ? I_PAUSE : I_PLAY; if (vid) vid.classList.toggle('playing', on); },
      seg: (k, n) => { spans.forEach((x, j) => { x.classList.toggle('cur', j === k); x.classList.toggle('past', j < k); }); bar.style.width = ((k + 1) / n * 100) + '%'; nn.textContent = (k + 1) + ' / ' + n; if (cap) cap.textContent = segs[k]; const c = spans[k]; if (c && !vid) c.scrollIntoView({ block: 'center', behavior: 'smooth' }); },
      done: () => { pp.innerHTML = I_REPLAY; if (vid) vid.classList.remove('playing'); }
    });
    const watch = setInterval(() => { if (!lay.isConnected) { pl.destroy(); clearInterval(watch); } }, 400);
    setTimeout(() => pl.play(), 450);
    return lay;
  }
  function audioBody(l) {   // same text as the lesson page, every sentence wrapped so it can be highlighted while it is read
    let n = 0; const sp = t => `<span class="cpm-s" data-act="cpm-seek" data-i="${n++}">${esc(t)} </span>`;
    return l.blocks.map(b => b[0] === 'h' ? `<h3 class="cp-h3">${sp(plain(b[1]))}</h3>` : (b[0] === 'ul' || b[0] === 'ol') ? `<${b[0]} class="cp-ls">${b[1].map(x => `<li>${sp(plain(x))}</li>`).join('')}</${b[0]}>` : `<p class="cp-lp">${plain(b[1]).split(/(?<=[.!?])\s+/).filter(Boolean).map(sp).join('')}</p>`).join('');
  }
  function lessonDoneScreen(id) { const l = lessonOf(id); doneSheet('Lesson complete', l ? l.t : 'Nice work.'); }
  function doneSheet(title, sub) {   // bottom sheet confirmation, then back to Home
    const sh = document.createElement('div'); sh.className = 'cps lcd';
    sh.innerHTML = `<div class="cps-back"></div><div class="cps-panel lcd-panel" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="cps-head"><span class="cps-grab"></span></div>
      <div class="lcd-body"><span class="lcd-anim"><i class="lcd-r1"></i><i class="lcd-r2"></i><svg class="lcd-ck" viewBox="0 0 96 96" width="112" height="112" aria-hidden="true"><circle class="lcd-c" cx="48" cy="48" r="38" fill="none" stroke="#2E9B63" stroke-width="7" stroke-linecap="round"/><circle class="lcd-f" cx="48" cy="48" r="38" fill="#2E9B63"/><path class="lcd-p" d="M30 49l12 12 24-26" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
      <h2>${esc(title)}</h2><p>${esc(sub)}</p></div></div>`;
    $('#phone').appendChild(sh); requestAnimationFrame(() => requestAnimationFrame(() => sh.classList.add('in')));
    if (typeof celebrate === 'function') try { celebrate(); } catch (e) { }
    let gone = 0; const leave = () => { if (gone) return; gone = 1; sh.classList.remove('in'); $$('.layer').forEach(x => popLayer(x)); go('home'); renderHome(); setTimeout(() => sh.remove(), 400); };
    $('.cps-back', sh).addEventListener('click', leave); setTimeout(leave, 2800);
  }
  function openLessonPage(l, audio) {   // lesson opens as a full page with a back arrow (audio = the same page, read aloud)
    const dn = (!l.skill || l.sbl) && !!INTRO.opened[l.id], fin = isFinalOpt();
    const btn = l.skill && document.documentElement.dataset.tab === 'c' ? `<button class="btn" data-act="cpc-done" data-id="${l.id}">Mark as done</button>` : l.skill && !l.sbl ? `<button class="btn" data-act="cps-go" data-id="${l.id}">Start skill practice</button>` : dn ? `<button class="btn ok seen" data-act="cp-lgot" data-id="${l.id}">${TICK}<span>${fin ? 'Marked as completed' : 'Marked as done'}</span></button>` : `<button class="btn" data-act="cp-lgot" data-id="${l.id}">${fin ? 'Mark as completed' : 'Got it'}</button>`;
    const extra = `<div class="cpp-end">${btn}</div>`, showNow = dn;   // Final: the button appears at the end of the text once Read more is opened
    const segs = audio ? segsOf(l) : null;
    const ctl = audio ? `<div class="cpm-foot"><div class="cpm-ctl"><button type="button" class="cpm-pp" data-act="cpm-toggle" aria-label="Play or pause">${I_PLAY}</button><div class="cpm-bar"><i></i></div><span class="cpm-n">1 / ${segs.length}</span></div></div>` : '';
    const body = audio ? audioBody(l) + extra : (fin ? (showNow && l.blocks.length > 1 ? l.blocks.map(blockHTML).join('') + extra : finalBody(l, extra)) : l.blocks.map(blockHTML).join(''));
    const lay = pushLayer(`<div class="cpp-img"><img src="assets/${LPHOTO[l.id] || 'onb-1.jpg'}" alt="" loading="eager"></div>${mdHead('')}<div class="layer-body md-body cp-body"><div class="cp-wrap cpp"><h1 class="cpp-t">${l.t}</h1>${dn ? `<span class="cps-done">${ic('check', 13, 3.2)}Completed</span>` : ''}${body}</div></div>${audio ? ctl : (fin ? '' : `<div class="cpp-foot">${btn}</div>`)}`, 'md-layer cp-layer cpi-layer cpp-layer' + (fin || audio ? ' cpp-fin' : '') + (audio ? ' cpp-audio' : ''));
    const tsp = $('.md-sp', lay); if (tsp) tsp.outerHTML = `<span class="cpp-tools"><button type="button" class="cpp-tb${audio ? ' on' : ''}" data-act="cp-media" data-k="audio" data-id="${l.id}" aria-label="Listen">${SVG(I_HEAD)}</button><button type="button" class="cpp-tb" data-act="cp-media" data-k="video" data-id="${l.id}" aria-label="Watch">${SVG(I_VID)}</button></span>`;
    if (audio) {
      const pp = $('.cpm-pp', lay), bar = $('.cpm-bar i', lay), nn = $('.cpm-n', lay), spans = $$('.cpm-s', lay);
      const pl = lay._pl = makePlayer(segs, {
        state: on => { pp.innerHTML = on ? I_PAUSE : I_PLAY; },
        seg: (k, n) => { spans.forEach((x, j) => { x.classList.toggle('cur', j === k); x.classList.toggle('past', j < k); }); bar.style.width = ((k + 1) / n * 100) + '%'; nn.textContent = (k + 1) + ' / ' + n; const c = spans[k]; if (c) c.scrollIntoView({ block: 'center', behavior: 'smooth' }); },
        done: () => { pp.innerHTML = I_REPLAY; }
      });
      const watch = setInterval(() => { if (!lay.isConnected) { pl.destroy(); clearInterval(watch); } }, 400);
      setTimeout(() => pl.play(), 450);
    }
    return lay;
  }
  function openTopic(l) {
    if (isOpt1() || isFinalOpt()) return openLessonPage(l);   // full text in a bottom sheet over the list
    closeTopic(); INTRO.cur = l.id;
    const sh = document.createElement('div'); sh.className = 'cps';
    sh.innerHTML = `<div class="cps-back" data-act="cp-itclose"></div><div class="cps-panel" role="dialog" aria-modal="true" aria-label="${esc(l.t)}"><div class="cps-head"><span class="cps-grab"></span></div><div class="cps-scroll"><h2>${l.t}</h2>${INTRO.opened[l.id] ? `<span class="cps-done">${ic('check', 13, 3.2)}Completed</span>` : ''}${finalBody(l)}</div><div class="cps-foot">${INTRO.opened[l.id] ? `<button class="btn ok seen" data-act="cp-itgot"><svg class="cps-tick" viewBox="0 0 28 28" width="26" height="26"><circle class="cps-tc" cx="14" cy="14" r="11" fill="none" stroke="#fff" stroke-width="2.4"/><path class="cps-tp" d="M8.5 14.5l3.8 3.8 7.2-8" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${isFinalOpt() ? 'Marked as completed' : 'Marked as done'}</span></button>` : `<button class="btn" data-act="cp-itgot">${isFinalOpt() ? 'Mark as completed' : 'Got it'}</button>`}</div></div>`;
    const panel = $('.cps-panel', sh), head = $('.cps-head', sh); let y0 = null, dy = 0;
    head.addEventListener('pointerdown', e => { y0 = e.clientY; dy = 0; panel.style.transition = 'none'; head.setPointerCapture(e.pointerId); });
    head.addEventListener('pointermove', e => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); panel.style.transform = `translateY(${dy}px)`; });
    const end = () => { if (y0 === null) return; y0 = null; panel.style.transition = ''; if (dy > 90) closeTopic(); else panel.style.transform = ''; };
    head.addEventListener('pointerup', end); head.addEventListener('pointercancel', end);
    /* swipe / drag down anywhere on the sheet (when the text is at the top) closes it */
    const sc = $('.cps-scroll', sh); let ty = null, tdy = 0, mouse = false;
    const begin = y => { ty = y; tdy = 0; };
    const move = (y, ev) => { if (ty === null) return; const d = y - ty; if (d > 0 && sc.scrollTop <= 0) { tdy = d; panel.style.transition = 'none'; panel.style.transform = `translateY(${d}px)`; if (ev.cancelable) ev.preventDefault(); } else if (tdy) { tdy = 0; panel.style.transform = ''; } };
    const fin = () => { if (ty === null) return; ty = null; panel.style.transition = ''; if (tdy > 90) closeTopic(); else panel.style.transform = ''; tdy = 0; };
    panel.addEventListener('touchstart', e => begin(e.touches[0].clientY), { passive: true });
    panel.addEventListener('touchmove', e => move(e.touches[0].clientY, e), { passive: false });
    panel.addEventListener('touchend', fin); panel.addEventListener('touchcancel', fin);
    panel.addEventListener('mousedown', e => { if (e.target.closest('button,.cps-head')) return; mouse = true; begin(e.clientY); });
    window.addEventListener('mousemove', e => { if (mouse) move(e.clientY, e); });
    window.addEventListener('mouseup', () => { if (mouse) { mouse = false; fin(); } });
    $('#phone').appendChild(sh); INTRO.sheet = sh; requestAnimationFrame(() => requestAnimationFrame(() => sh.classList.add('in'))); introPaint();
  }
  function introDone() {   // reading all 5 modules counts as finishing those lessons (20 XP each, once)
    const rd = (S.lessonsRead = S.lessonsRead || {}), fresh = LESSONS.filter(l => INTRO.opened[l.id] && !rd[l.id]); S.cpIntroDone = today();
    if (fresh.length) { const b = S.cpXP || 0; fresh.forEach(l => { rd[l.id] = today(); }); S.cpXP = b + 20 * fresh.length; bumpStreak(); const r = { badges: [] }; newBadges(r); toast('+' + 20 * fresh.length + ' XP for reading'); }
    save(); closeTopic(); popLayer(INTRO.layer);
    const nx = VIS.find(a => unlocked(a.id) && !entries(a.id).length); startAct(nx || VIS[0]);
  }

  const SHOW_TABS = false;   // the Activities | Lessons switch is hidden; lessons are read from the Start Now page
  const SHOW_GAME_UI = false;   // XP / level / badges card and daily challenge are hidden for now; the XP logic still runs
  const BLURB = { 'craving-plan': 'Plan what you will do when a craving hits.', triggers: 'Find what sets your cravings off.', track: 'Note when a trigger shows up, and what happened.' };
  const STEPNAME = { 'craving-plan': 'Craving plan', triggers: 'Triggers', track: 'Track' };
  const TONES = ['cpp-t0', 'cpp-t1', 'cpp-t2', 'cpp-t3', 'cpp-t4'];
  function pickerHTML() {
    const list = VIS.map((a, n) => ({ a, n })).sort((x, y) => (fav()[y.a.id] ? 1 : 0) - (fav()[x.a.id] ? 1 : 0) || x.n - y.n);
    const x = S.cpXP || 0, L = lvInfo(x), yday = (() => { const y = new Date(); y.setDate(y.getDate() - 1); return y.toISOString().slice(0, 10); })();
    const st = S.cpStreak || {}, streak = (st.last === today() || st.last === yday) ? st.n || 0 : 0;
    const have = S.cpBadges || {}, ch = challenge(), VB = BADGES.filter(b => !b.hide), got = VB.filter(b => have[b.id]).length, C = 2 * Math.PI * 26;
    const FLAME = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="currentColor"><path d="M12 2c1 3.500 4.500 5 4.500 9.500A4.500 4.500 0 0 1 12 16a4.500 4.500 0 0 1-4.500-4.500c0-1.500.6-2.600 1.500-3.500.2 1.100.9 1.800 1.700 2C10.500 7 11 4.500 12 2zM12 22a6 6 0 0 1-6-6c0-.8.2-1.500.5-2.200 1 1.800 3 3.200 5.500 3.200s4.500-1.400 5.500-3.200c.3.700.5 1.400.5 2.200a6 6 0 0 1-6 6z"/></svg>';
    const gameCard = `<div class="cq"><div class="cq-top"><span class="cq-ring"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26" class="bg"/><circle cx="30" cy="30" r="26" class="fg" style="stroke-dasharray:${(C * L.pct / 100).toFixed(1)} ${C.toFixed(1)}"/></svg><b>${L.i + 1}</b></span>
          <span class="cq-who"><b>${L.name}</b><small>${x} XP${L.nxt ? ' · ' + (L.nxt - x) + ' to level ' + (L.i + 2) : ' · top level'}</small></span><span class="cq-streak${streak ? ' on' : ''}">${FLAME}${streak ? streak + '-day' : 'No streak'}</span></div>
        <div class="cq-bh"><b>Badges</b><span>${got} of ${VB.length}</span></div>
        <div class="cq-badges" role="list">${VB.map(b => `<div class="cq-b${have[b.id] ? ' on' : ''}" role="listitem" aria-label="${b.n}${have[b.id] ? ', earned' : ', locked: ' + b.d}"><span>${ic(b.ic, 20, 1.8)}</span><small>${b.n}</small></div>`).join('')}</div></div>`;
    const chalCard = `<button class="cq-chal" data-act="cp-open" data-id="${ch.id}"><span class="cq-chal-ic">${ic(ch.ic, 22, 1.8)}</span><span class="cq-chal-tx"><small>Today’s challenge</small><b>${ch.t}</b></span><span class="cq-chal-x">2× XP</span></button>`;
    return `<div class="cp-wrap cpp">${SHOW_GAME_UI ? gameCard : ''}
      ${CP.tab === 'learn' && SHOW_TABS ? lessonListHTML() : `${SHOW_GAME_UI ? chalCard : ''}
      ${(() => { const dn = VIS.filter(a => entries(a.id).length).length, all = dn === VIS.length, curI = all ? VIS.length : dn;
        if (all) return `<div class="cpd"><span class="cpd-ck">${ic('check', 30, 3)}</span><h2>You finished all ${VIS.length} steps</h2><p>Your work is saved in your Journaling. Tap any step to look at it or change it.</p></div>`;
        return `<div class="cpt2"><div class="cpt2-t"><b>${all ? 'All done' : 'Step ' + (curI + 1) + ' of ' + VIS.length}</b><span>${all ? 'Nice work' : dn + ' done'}</span></div><div class="cpt2-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${VIS.length}" aria-valuenow="${dn}"><i style="width:${dn / VIS.length * 100}%"></i></div></div>`; })()}
      <ul class="cps-steps">${VIS.map((a, idx) => { const n = entries(a.id).length, open = unlocked(a.id), cur = open && !n && VIS.slice(0, idx).every(v => entries(v.id).length > 0);
        return cur
          ? `<li class="cps-st cur"><div class="cps-card open">${WAVES}<span class="cps-big" aria-hidden="true">${ic(a.ic, 120, 1.2)}</span><span class="cp-ric">${ic(a.ic, 26, 1.7)}</span><small>Step ${idx + 1} · ${a.mins} min</small><h3>${a.t}</h3><p class="cps-intro">${BLURB[a.id] || ''}</p><button class="btn" data-act="cp-open" data-id="${a.id}">${drafts()[a.id] ? 'Continue' : 'Start'}<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div></li>`
          : `<li class="cps-st${n ? ' done' : ''}${open ? '' : ' lock'}"><button class="cps-row" data-act="cp-open" data-id="${a.id}"${open ? '' : ' disabled'}><span class="cps-mark">${n ? ic('check', 14, 3.2) : open ? idx + 1 : ic('lock', 13, 2)}</span><b>${a.t}${n ? `<small>${n > 1 ? n + ' entries saved' : 'Saved'}</small>` : ''}</b><em>${n ? 'View' : open ? '' : 'Locked'}</em></button></li>`; }).join('')}</ul>
      ${VIS.every(a => entries(a.id).length) ? `<div class="cpd-act"><button class="btn" data-act="cp-add">${ic('plus', 18, 2.6)}Add a new trigger entry</button><button class="btn ghost" data-act="cp-done">Back to home</button></div>` : ''}`}</div>`;
  }
  const repaintPicker = () => { if (CP.picker && CP.picker.isConnected) { const b = $('.cp-body', CP.picker), k = CP.picker.scrollTop; b.innerHTML = pickerHTML(); CP.picker.scrollTop = k; } };

  function openPicker() {
    CP.picker = pushLayer(`${mdHead('Skill practice')}<div class="layer-body md-body cp-body"></div>`, 'md-layer cp-layer'); repaintPicker();
  }
  function openAct(act) {
    CP.lesson = null; CP.act = act; CP.a = blank(act); CP.step = 0; CP.editId = null; CP.intro = true; CP.guided = false; CP.reward = null;
    const d = drafts()[act.id]; if (d) { Object.assign(CP.a, d.a); CP.step = d.step || 0; CP.editId = d.editId || null; }
    CP.layer = pushLayer(`<div class="layer-top fin-head md-head cp-xhead"><span class="md-sp"></span><span class="fh-t">${act.t}</span><button class="plain-btn" data-act="close-layer" aria-label="Close">${ic('x', 22, 2)}</button></div><div class="layer-body md-body cp-body"></div>`, 'md-layer cp-layer'); CP.layer._cleanup = stopGuide; paint(body());
  }
  function startAct(act) {   // a fresh start goes straight to step 1; a saved or half-done one shows its intro with the options
    openAct(act); switchAct(act);   // always straight into the form: a draft or the latest saved entry loads, otherwise it is blank
  }
  function load(e) { CP.a = Object.assign(blank(CP.act), JSON.parse(JSON.stringify(e.a))); CP.editId = e.id; CP.step = 0; CP.intro = false; paint(body()); }
  const lastEntry = () => nb().find(x => x.id === CP.editId) || entries(CP.act.id).pop();

  Object.assign(ACT, {
    'cp-start': () => { const tb = document.documentElement.dataset.tab; if (tb === 's') return window.CP_SKILLS(); if (tb === 'j') return window.CP_JOURNAL(); freshRun(); openIntro(); },
    'fpr-go': el => { const l = layerOf(el); if (l) popLayer(l); if (document.documentElement.dataset.tab === 'c') { const l = window.CP_SKILL_PAGE('square-breathing'); if (l) return setTimeout(() => openLessonPage(l), 250); } setTimeout(openIntro, 250); },      // the result screen and the "one more step" sheet open the same cravings flow
    'focus-open': () => { const tb = document.documentElement.dataset.tab; if (tb === 's') return window.CP_SKILLS(); if (tb === 'j') return window.CP_JOURNAL(); freshRun(); openIntro(); },
    'cp-media': el => { const al = el.closest('.cpp-audio'); if (al && el.dataset.k === 'audio') { const l = lessonOf(el.dataset.id); al._pl && al._pl.destroy(); try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { } popLayer(al); if (l) setTimeout(() => openLessonPage(l), 250); return; } if (el.dataset.id) return openMedia(el.dataset.k, el.dataset.id); toast(el.dataset.k === 'audio' ? 'Audio version coming soon' : 'Video version coming soon'); },
    'cpm-toggle': el => { const l = el.closest('.layer'); l && l._pl && l._pl.toggle(); },
    'cpm-seek': el => { const l = el.closest('.layer'); l && l._pl && l._pl.seek(+el.dataset.i); },
    'cp-itopic': el => {
      if (document.documentElement.dataset.opt !== '2') return openTopic(lessonOf(el.dataset.id));
      const it = el.closest('.cpi-item'), was = it.classList.contains('open');   // expand / collapse in place (one open at a time)
      $$('.cpi-item.open', INTRO.layer).forEach(x => { x.classList.remove('open'); $('.cpi-card', x).setAttribute('aria-expanded', 'false'); });
      INTRO.exp = was ? null : el.dataset.id;
      if (!was) { it.classList.add('open'); el.setAttribute('aria-expanded', 'true'); setTimeout(() => it.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 260); }
    },
    'cp-iacc-done': el => {
      const id = el.dataset.id; if (!INTRO.opened[id]) { INTRO.opened[id] = 1; (S.cpOpened = S.cpOpened || {})[id] = 1; save(); }
      const it = el.closest('.cpi-item'); it.classList.remove('open'); INTRO.exp = null; el.classList.add('ok'); el.textContent = 'Marked as done';
      const card = $('.cpi-card', it); card.classList.add('done'); card.setAttribute('aria-expanded', 'false'); const nm = $('.cpi-num', card);
      if (nm && !$('.cpi-ok', nm)) nm.insertAdjacentHTML('beforeend', `<i class="cpi-ok">${ic('check', 11, 3.4)}</i>`);
    },
    'cp-itclose': () => closeTopic(),
    'cp-lgot': el => {
      const lay = el.closest('.layer'), id = el.dataset.id, fin = isFinalOpt();
      if (el.classList.contains('seen')) { popLayer(lay); return; }
      if (el.dataset.busy) return; el.dataset.busy = 1;
      el.classList.add('ld'); el.innerHTML = '<svg class="cps-ring" viewBox="0 0 28 28" width="26" height="26"><circle cx="14" cy="14" r="11" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>';
      setTimeout(() => {
        el.classList.remove('ld'); el.classList.add('ok'); el.innerHTML = TICK + '<span>' + (fin ? 'Marked as completed' : 'Marked as done') + '</span>';
        setTimeout(() => { if (id) { INTRO.opened[id] = 1; (S.cpOpened = S.cpOpened || {})[id] = 1; save(); } (S.skillDone = S.skillDone || {})[id] = today(); save(); introPaint(); lessonDoneScreen(id); }, 1000);
      }, 750);
    },
    'cp-more': el => { const r = $('.cps-rest', el.parentNode); if (!r) return; r.hidden = false; el.remove(); setTimeout(() => r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 50); },
    'cp-itgot': el => {   // ring draws round the button, then a tick draws in, then "Marked as done"
      if (el.classList.contains('seen')) { closeTopic(); return; }
      if (el.dataset.busy) return; el.dataset.busy = 1; const id = INTRO.cur;
      el.classList.add('ld'); el.innerHTML = '<svg class="cps-ring" viewBox="0 0 28 28" width="26" height="26"><circle cx="14" cy="14" r="11" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>';
      setTimeout(() => {
        el.classList.remove('ld'); el.classList.add('ok');
        el.innerHTML = '<svg class="cps-tick" viewBox="0 0 28 28" width="26" height="26"><circle class="cps-tc" cx="14" cy="14" r="11" fill="none" stroke="#fff" stroke-width="2.4"/><path class="cps-tp" d="M8.5 14.5l3.8 3.8 7.2-8" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + (isFinalOpt() ? 'Marked as completed' : 'Marked as done') + '</span>';
        setTimeout(() => { if (id) { INTRO.opened[id] = 1; (S.cpOpened = S.cpOpened || {})[id] = 1; save(); } (S.skillDone = S.skillDone || {})[id] = today(); save(); introPaint(); lessonDoneScreen(id); }, 1000);
      }, 750);
    },
    'cp-istart': () => introDone(),
    'cp-open': el => {
      if (unlocked(el.dataset.id)) startAct(actOf(el.dataset.id));
    },
    'cp-tab': el => { CP.tab = el.dataset.v; repaintPicker(); },
    'cp-lesson': el => openLesson(lessonOf(el.dataset.id)),
    'cp-lfinish': () => finishLesson(),
    'cp-goto': el => {   // jump to a linked lesson or activity; drafts are already saved as the user types
      const to = el.dataset.to, cur = layerOf(el); stopGuide(); popLayer(cur);
      setTimeout(() => { if (to.startsWith('l:')) openLesson(lessonOf(to.slice(2))); else openAct(actOf(to.slice(2))); }, 300);
    },
    'cp-fav': el => { const f = fav(), k = el.dataset.id; if (f[k]) delete f[k]; else f[k] = 1; save(); repaintPicker(); },
    'cp-begin': () => { CP.intro = false; CP.step = 0; paint(body()); },
    'cp-continue': () => { CP.intro = false; paint(body()); },
    'cp-tab': el => { const a = actOf(el.dataset.id); if (a && unlocked(a.id) && a !== CP.act) switchAct(a); },
    'cp-add': () => { const a = actOf('track'); if (!a) return; openAct(a); ACT['cp-new'](); },
    'cp-new': () => { delete drafts()[CP.act.id]; CP.a = blank(CP.act); CP.editId = null; CP.step = 0; CP.intro = false; CP.guided = false; save(); paint(body()); },
    'cp-edit': () => { const e = lastEntry(); if (e) load(e); },
    'cp-entry': el => { const e = nb().find(x => x.id === el.dataset.id); if (e) load(e); },
    'cp-next': () => { CP.step = Math.min(CP.act.steps.length - 1, CP.step + 1); draft(); paint(body()); },
    'cp-back': () => { CP.step = Math.max(0, CP.step - 1); draft(); paint(body()); },
    'cp-guide': el => runGuide(el),
    'cp-scale': el => { CP.a[el.dataset.k] = +el.dataset.v; $$('.cp-sc[data-k="' + el.dataset.k + '"]', CP.layer).forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); draft(); },
    'cp-chip': el => {
      const f = fieldOf(el.dataset.k), v = el.dataset.v;
      if (f.single) CP.a[f.k] = CP.a[f.k] === v ? '' : v; else { const arr = CP.a[f.k], i = arr.indexOf(v); if (i < 0) arr.push(v); else arr.splice(i, 1); }
      $$('.cp-chip[data-k="' + f.k + '"]', CP.layer).forEach(b => { const on = f.single ? CP.a[f.k] === b.dataset.v : CP.a[f.k].includes(b.dataset.v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); draft();
    },
    'cp-strat': el => { toggleStrat(el.dataset.s); draft(); const k = CP.layer.scrollTop; $('.cp-body', CP.layer).innerHTML = body(); CP.layer.scrollTop = k; },
    'cp-prevact': () => { const i = VIS.findIndex(a => a.id === CP.act.id); if (i > 0) switchAct(VIS[i - 1]); },
    'cp-cancel': () => { stopGuide(); popLayer(CP.layer); },
    'cp-cancel-ask': () => {   // ask first, then cancel
      if ($('.cp-confirm')) return;
      const l = pushLayer(`<div class="sheet trig lo-sheet cp-confirm"><span class="grab"></span>
        <h2>Cancel this skill practice?</h2>
        <p class="trig-p">What you have entered on this page will not be saved.</p>
        <div class="lo-btns"><button class="btn ghost lo-cancel" data-act="close-layer">Keep going</button><button class="btn lo-yes" data-act="cp-cancel-yes">Yes, cancel</button></div></div>`, 'sheet-wrap');
      l.addEventListener('click', e => { if (e.target === l) popLayer(l); });
    },
    'cp-cancel-yes': () => {
      const act = CP.act; if (act) { drafts()[act.id] = null; save(); CP.a = blank(act); }
      stopGuide(); $$('.layer').filter(x => x.querySelector('.cp-confirm')).forEach(popLayer); if (CP.layer) popLayer(CP.layer);
      if (typeof tab !== 'undefined' && tab === 'home') renderHome();
    },
    'cp-save': () => {
      if (CP.act.custom === 'plan') { if (selected().length < 2) return toast('Choose at least 2 strategies'); if (!String(CP.a.name || '').trim()) CP.a.name = 'My craving plan'; }
      const a = JSON.parse(JSON.stringify(CP.a)), first = !CP.editId && !entries(CP.act.id).length;
      if (!hasAny(a)) return toast('Add an answer first');
      CP.reward = null;
      if (CP.editId) { const e = nb().find(x => x.id === CP.editId); if (e) { e.a = a; e.date = today(); } }
      else { CP.reward = award(CP.act); const e = { id: 'e' + Date.now(), type: CP.act.id, title: CP.act.t, date: today(), a }; nb().push(e); CP.editId = e.id; newBadges(CP.reward); }
      delete drafts()[CP.act.id]; save();
      if (document.documentElement.dataset.tab === 'c') {   // Check + Activity: one activity, then straight back to Home
        done(); S.cpOpened = {}; S.cpPos = null; S.cpDrafts = {}; S.cpBase = nb().length; INTRO.opened = {}; INTRO.exp = null; save();
        $$('.layer').forEach(l => popLayer(l)); go('home'); renderHome(); toast('Activity saved'); return;
      }
      const nx = nextAct(CP.act.id);
      if (nx && CP.act.custom) {   // Save and Continue: straight on to the next step, no extra screen
        done(); save(); repaintPicker(); if (tab === 'home') renderHome(); toast('Saved to Journaling'); switchAct(nx); return;
      }
      if (!nx) { S.cpOpened = {}; S.cpPos = null; S.cpDrafts = {}; S.cpBase = nb().length; INTRO.opened = {}; INTRO.exp = null; save(); }
      paint(savedScreen(first)); celebrate(); repaintPicker();
    },
    'cp-nextact': el => {   // straight on to the next step; the day's first activity still counts
      stopGuide(); popLayer(layerOf(el)); done(); save(); repaintPicker(); if (tab === 'home') renderHome();
      setTimeout(() => startAct(actOf(el.dataset.id)), 300);
    },
    'cp-done': el => {
      stopGuide(); popLayer(layerOf(el)); if (CP.lesson) { CP.lesson = null; repaintPicker(); return; }
      const earned = done(); S.cpOpened = {}; S.cpPos = null; S.cpDrafts = {}; S.cpBase = nb().length; INTRO.opened = {}; INTRO.exp = null; save(); repaintPicker();
      if (CP.picker && CP.picker.isConnected) popLayer(CP.picker);
      if (tab === 'home') renderHome(); if (earned) setTimeout(claimPopup, 450);
    }
  });
  document.addEventListener('input', e => {
    const t = e.target; if (!t.classList || !CP.act || CP.lesson) return;
    if (t.classList.contains('cp-rgi')) { CP.a[t.dataset.k] = String(t.value); const g = t.closest('.cp-rg'); g.classList.add('set'); $('output', g).textContent = t.value; draft(); return; }
    if (!t.classList.contains('cp-in')) return;
    CP.a[t.dataset.k] = t.value; draft();
  });
  /* remember the page the person is on, so a refresh (or coming back) lands on the same page */
  (function () {
    S.cpOpened = {}; S.skillDone = {}; S.lessonsRead = {}; S.notebook = []; S.cpDrafts = {}; S.urges = []; save();   // a refresh starts every lesson and skill fresh
    const saved = S.cpPos || null;
    const place = () => { const ls = $$('.layer'), top = ls[ls.length - 1]; if (!top) return null; if (top.classList.contains('cps-layer')) return null; if (top.classList.contains('cpi-layer')) return { v: 'intro' }; if (CP.layer && top === CP.layer && CP.act) return { v: 'act', id: CP.act.id }; return null; };
    const track = () => setInterval(() => { try { const p = place(), a = p ? JSON.stringify(p) : '', b = S.cpPos ? JSON.stringify(S.cpPos) : ''; if (a !== b) { S.cpPos = p; save(); } } catch (e) { } }, 400);
    window.addEventListener('DOMContentLoaded', () => setTimeout(() => {
      try {
        S.cpPos = null; save();   // a refresh always lands on Home: no page is restored
      } catch (e) { }
      track();
    }, 1000));
  })();
  /* Skills Final / Journaling Final tabs: jump straight to those screens */
  const SKILLS = [['square-breathing', 'Pause and Breathe – Square Breathing', 'Slow your breathing to calm your nervous system and ease stress.', 'onb-2.jpg'], ['urge-surfing', 'Urge Surfing', 'Ride the craving like a wave until it passes.', 'onb-3.jpg'], ['distract', 'Distracting Activities', 'Move your mind to something else while the urge fades.', 'onb-4.jpg'], ['support', 'Reaching for Social Support', 'Reach out to someone you trust when a craving hits.', 'onb-1.jpg'], ['good-bad', 'The Good and the Bad', 'Weigh what using gives you against what it costs you.', 'onb-7.jpg']];
  function skillsHTML() {   // always the same skills in the same order; each shows Completed or Pending
    const A = id => ACTS.find(x => x.id === id);
    const done = id => !!((S.skillDone && S.skillDone[id]) || INTRO.opened[id] || (S.cpOpened && S.cpOpened[id])) || (!!A(id) && entries(id).length > 0);
    const all = SKILLS.filter(x => A(x[0])), cur = all[0], others = all.slice(1);
    const icOf = id => A(id).ic;
    const chip = d => `<em class="cpf-chip ${d ? 'ok' : 'pd'}">${d ? SVG('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 15) + 'Completed' : SVG('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', 15) + 'Pending'}</em>`;
    const card = `<div class="cpf-card"><div class="cpf-art ph"><img src="assets/${cur[3]}" alt="">${chip(done(cur[0]))}</div><div class="cpf-body"><h4>${cur[1]}</h4><p>${cur[2]}</p><div class="cpf-act"><button class="btn cpf-start" data-act="cps-start" data-id="${cur[0]}">${done(cur[0]) ? 'View again' : 'Start'}</button>${mediaBtns(cur[0])}</div></div></div>`;
    const list = `<h3 class="cpv-h">More Skills</h3><div class="cpf-list">${others.map((x, k) => { const t = FTINT[k % FTINT.length]; return `<button type="button" class="cpf-row" data-act="cps-start" data-id="${x[0]}"><span class="cpf-i" style="background:${t[0]};color:${t[1]}">${ic(icOf(x[0]), 24, 1.8)}</span><span class="cpf-t"><b>${x[1]}</b>${chip(done(x[0]))}</span><span class="cpv-go">${ic('chev', 16, 2.2)}</span></button>`; }).join('')}</div>`;
    return `${mdHead('')}<div class="layer-body md-body cp-body"><div class="cp-wrap cpv cpf"><h1 class="cpv-title">Skills</h1><h3 class="cpv-h">Today’s Skill</h3>${card}${list}</div></div>`;
  }
  const SKMORE = {"square-breathing": "It is one of the quickest coping skills to learn, and it works because it gives your body and your mind a job to do while the craving rises. Slow, even breaths tell your nervous system that you are safe, which eases the racing heart, tight chest and restlessness that often come with an urge. Cravings usually peak and pass within a few minutes, so you only need to stay with the breath until the wave settles. The more you practise when you feel fine, the easier it is to reach for it when a craving hits, and you can do it quietly without anyone noticing.", "urge-surfing": "Cravings feel urgent, but they are not commands. When you stop fighting an urge and simply notice it, you will see that it changes: it builds, reaches a peak, and then fades, usually within 10 to 30 minutes. You do not have to act on it, and you do not have to make it go away. Notice where you feel it in your body, name the feeling, and keep breathing while it rises and falls. Each time you ride a wave out without using, you teach your brain that cravings pass, and the next one loses some of its power.", "distract": "You do not need to push the craving away. You only need to give your attention somewhere else long enough for the urge to rise, peak and pass. Distraction works best when it matches how you feel: a quick, active task like a walk or tidying up when you have energy, or something calm like music or a puzzle when you are tired or stressed. It helps to build a short list of activities ahead of time, so when a craving hits you do not have to think, you just pick one and begin.", "support": "You do not have to get through cravings alone, and asking for help is a strength, not a weakness. The person on the other end does not need to fix anything. Sometimes it helps just to hear a familiar voice, share what you are feeling, or talk about something completely different until the urge eases. It is easier to reach out in a hard moment if you have already decided who you would call and what you would say, so it is worth choosing two or three people now and keeping their numbers close.", "good-bad": "Cravings are good at selling a story: the relief, the comfort, the quick lift. What they leave out is what happens afterwards. Writing down both sides gives you a fuller picture to hold on to when your thinking narrows. List what using gives you in the short term, then what it costs you in your health, your relationships, your money and your goals, and finally what you gain by staying on track. Keep this list somewhere you can find it quickly, and read it the next time a craving tells you only half the story."};
  const mediaBtns = id => `<button type="button" class="cpf-ic" data-act="cp-media" data-k="audio" data-id="${id}" aria-label="Audio">${SVG(I_HEAD)}</button><button type="button" class="cpf-ic" data-act="cp-media" data-k="video" data-id="${id}" aria-label="Video">${SVG(I_VID)}</button>`;
  const SKCACHE = {};
  window.CP_SKILL_PAGE = id => {
    const sk = SKILLS.find(x => x[0] === id), A = ACTS.find(x => x.id === id); if (!sk || !A) return null;
    if (!SKCACHE[id] && id === 'square-breathing') { LPHOTO[id] = sk[3]; SKCACHE[id] = { id, skill: true, sbl: true, t: sk[1], mins: A.mins, blocks: [
      ['p', 'Box breathing, or square breathing, is a deep breathing technique that can help you slow down your breathing. It works by distracting your mind as you count to four, calming your nervous system, and decreasing stress in your body. This simple relaxation technique helps you return your breathing to a relaxed rhythm which calms your mind and improves your ability to focus your thoughts.'],
      ['p', 'You can do the box breathing exercise where ever you are when you start to feel tense or overwhelmed. You can practice it at work, at home, or in public.'],
      ['p', 'Box breathing is easy and quick to learn. Anyone can practice this technique and it\u2019s useful in stressful situations when you want to re-center yourself or improve concentration. However, you don\u2019t have to practice box breathing only when you are stressed. You can do it to calm your mind and body, allowing yourself to reset and stay fresh.'],
      ['p', 'To get started \u2013 sit, stand or lie down on your back. If you are sitting make sure your back is supported and your feet are on the floor. As you breathe, notice the rise and fall of your chest and stomach. If you notice that your chest is rising but not your stomach, you are shallow breathing. Adjust your breathing so that you allow your stomach to rise too. The instructions below are for four second rounds \u2013 if that feels too long, start with two or three seconds until you are comfortable.'],
      ['h', 'Four Steps to Master Box Breathing', 1],
      ['ul', ['Step 1: Breathe in, counting to four slowly in your head, roughly 1 second per count. Feel the air enter your lungs.', 'Step 2: Hold your breath for 4 seconds. Try to avoid inhaling or exhaling.', 'Step 3: Slowly exhale through your mouth for 4 seconds.', 'Step 4: Wait for another 4 seconds before you breathe in again.'], 'steps'],
      ['p', 'Repeat this exercise for approximately 30 seconds - until you feel re-centered, more relaxed, and in control.']] }; }
    if (!SKCACHE[id]) { LPHOTO[id] = sk[3]; SKCACHE[id] = { id, skill: true, t: sk[1], mins: A.mins, blocks: [['p', (A.intro || sk[2]) + ' ' + (SKMORE[id] || '')], ['h', 'What you will do'], ['ol', (A.steps || []).map(st => `<b>${st.t}.</b> ${st.d || ''}`)], ['p', `It takes about ${A.mins} minutes. Your answers are saved to your Journaling, so you can come back to them any time.`]] }; }
    return SKCACHE[id];
  };
  Object.assign(ACT, { 'ci-start': () => { if (window.startCheckin) window.startCheckin(); } });
  window.CP_SKILLS = () => { try { pushLayer(skillsHTML(), 'md-layer cp-layer cpi-layer cps-layer'); } catch (e) { } };
  Object.assign(ACT, { 'cps-start': el => { const l = lessonOf(el.dataset.id); if (l) openLessonPage(l); },
    'cpc-done': () => {
      S.cpXP = (S.cpXP || 0) + 20; bumpStreak(); S.cpOpened = {}; S.cpPos = null; S.cActDone = today(); save();
      const lv = lvInfo(S.cpXP), stk = (S.cpStreak && S.cpStreak.n) || 1;
      pushLayer(`<div class="cpc-ok"><div class="cpc-top"><span class="cpc-tick">${ic('check', 46, 2.8)}</span><h1>Activity complete</h1><p>Great work. Every practice makes the next craving easier to ride out.</p></div>
        <div class="cpc-card"><div class="cpc-tiles"><div class="cpc-t g"><span><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#1F5A3A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8L3.5 9.7l5.9-.9z"/></svg></span><b>+20 XP</b><small>Earned today</small></div><div class="cpc-t c"><span>${ic('flame', 22, 2)}</span><b>${stk} day${stk > 1 ? 's' : ''}</b><small>Practice streak</small></div></div>
        <div class="cpc-lv"><div><b>${lv.name}</b><small>${lv.nxt ? (lv.nxt - S.cpXP) + ' XP to the next level' : 'Top level reached'}</small></div><i><u style="width:${lv.pct}%"></u></i></div></div>
        <div class="cpc-go"><small>Taking you home…</small><i><u></u></i></div></div>`, 'cpc-layer');
      if (typeof celebrate === 'function') try { celebrate(); } catch (e) { }
      setTimeout(() => { $$('.layer').forEach(l => popLayer(l)); go('home'); renderHome(); }, 2800);
    },
    'cps-go': el => { const a = ACTS.find(x => x.id === el.dataset.id); if (a) startAct(a); } });
  /* ───────── Journaling Final: write a journal entry, see past entries ───────── */
  const MOODS = [['great', 'Great', '#DDEBDF', '#2E7D4F', 'M8 14c1 2.2 2.4 3 4 3s3-.8 4-3'], ['good', 'Good', '#E1E9F5', '#3B6794', 'M8 15c1.2 1.4 2.4 2 4 2s2.8-.6 4-2'], ['okay', 'Okay', '#F6E8C9', '#8A5E14', 'M8.5 15.5h7'], ['low', 'Low', '#E8E2F5', '#5B47B8', 'M8 16.5c1.2-1.4 2.4-2 4-2s2.8.6 4 2'], ['rough', 'Rough', '#F4DCD8', '#A4453B', 'M8 17c1-2.2 2.4-3 4-3s3 .8 4 3']];
  const mood = m => MOODS.find(x => x[0] === m) || MOODS[2];
  const face = (m, w) => { const x = mood(m); return `<svg viewBox="0 0 24 24" width="${w || 26}" height="${w || 26}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="9.8" r=".5" fill="currentColor"/><circle cx="15" cy="9.8" r=".5" fill="currentColor"/><path d="${x[4]}"/></svg>`; };
  const CRAV = ['No craving', 'Mild', 'Strong'];
  const CRAVS = [['No craving', '#DDEBDF', '#2E7D4F', 'Feeling steady'], ['Mild', '#F6E8C9', '#8A5E14', 'A small urge'], ['Strong', '#F4DCD8', '#A4453B', 'Hard to resist']];
  const jbook = () => (S.urges = S.urges || []);
  window.CP_URGE_LESSON = { id: 'urges-log', t: 'Urges Log', mins: 2, blocks: [
    ['p', 'We\u2019ve talked before about how urges and cravings are common in the recovery process. They are not a sign of failure. Instead, try to learn from them and from your craving triggers. Your urges are like ocean waves: they get stronger only to a certain point, then they start subsiding and fading away. You win every time you defeat an urge by not using in response. Urges only get stronger if you give in and feed them.'],
    ['p', 'To see your effort and success, keep a log of your urges and how you handle them. Record the date, the situation, how strong the urge was from 1 to 100, and what you did to cope.'],
    ['p', 'In the situation space, include any thoughts or feelings that seemed to trigger the urge to use. After recording the coping behavior you used, say whether it helped and how long it took for the urge to go away.']] };
  LPHOTO['urges-log'] = 'onb-4.jpg';
  const EXLOG = [['4/16/26', 'Feeling stressed after disagreement with boss', 75, 'Shut myself in office and relaxed. Felt better after 20 minutes.'], ['4/17/26', 'Antsy at bedtime, trouble getting ready to sleep', 60, 'Took a hot shower and listened to a relaxation tape. Shower worked better.'], ['4/18/26', 'Went to Andy’s Diner where I used to drink', 80, 'Ordered tonic with lime. Close call. Should have prepared in advance.'], ['4/19/26', 'Payday, coworker suggested partying', 68, 'Suggested going for coffee instead. Coworker agreed.']];
  const JDEMO = () => EXLOG.map((d, n) => ({ id: 'demo' + n, demo: 1, dtxt: d[0], situation: d[1], intensity: d[2], coping: d[3] }));
  const jAll = () => { const own = jbook().map(e => Object.assign({ kind: 'j' }, e)), sk = nb().map(e => ({ kind: 'n', id: e.id, date: e.date, type: e.type, a: e.a })); const all = own.concat(sk); return all.length ? all.sort((a, b) => String(b.date).localeCompare(String(a.date))) : JDEMO(); };
  const JL = { layer: null };
  const urgeTone = n => n >= 70 ? ['#F4DCD8', '#A4453B', 'Strong'] : n >= 40 ? ['#F6E8C9', '#8A5E14', 'Medium'] : ['#DDEBDF', '#2E7D4F', 'Mild'];
  const jDate = e => e.dtxt || dateWord(e.date);
  const jRow = e => {
    const go = `<span class="cpv-go">${ic('chev', 16, 2.2)}</span>`;
    if (e.kind === 'n') { const a = actOf(e.type) || VIS[0]; return `<button type="button" class="cpf-row" data-act="cpj-open" data-id="${e.id}"><span class="cpf-i" style="background:#E1E9F5;color:#3B6794">${ic(a.ic, 24, 1.8)}</span><span class="cpf-t"><b>${esc(a.t)}</b><em class="cpf-chip ok">${SVG('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 15)}Skill practice · ${dateWord(e.date)}</em></span>${go}</button>`; }
    const t = urgeTone(e.intensity);
    return `<button type="button" class="cpf-row" data-act="cpj-view" data-id="${e.id}"><span class="cpf-i" style="background:${t[0]};color:${t[1]}">${ic('wave', 24, 1.9)}</span><span class="cpf-t"><b>${esc(e.situation)}</b><em class="cpf-chip" style="background:${t[0]};color:${t[1]}">Intensity ${e.intensity} · ${jDate(e)}</em></span>${go}</button>`;
  };
  function journalHTML() {
    const list = jAll();
    const card = `<div class="cpf-card"><div class="cpf-art ph"><img src="assets/onb-4.jpg" alt=""></div><div class="cpf-body"><h4>Urges Log</h4><p>Keep a log of your urges and how you handle them. Urges rise like a wave, then fade.</p><div class="cpf-act"><button class="btn cpf-start" data-act="cpj-new">Add to my log</button><button type="button" class="cpf-ic" data-act="cp-media" data-k="audio" data-id="urges-log" aria-label="Audio">${SVG(I_HEAD)}</button></div></div></div>`;
    return `${mdHead('')}<div class="layer-body md-body cp-body"><div class="cp-wrap cpv cpf cpj"><h1 class="cpv-title">Journaling</h1><h3 class="cpv-h">Today’s Entry</h3>${card}<h3 class="cpv-h">Previous Entries</h3><div class="cpf-list">${list.map(jRow).join('')}</div></div></div>`;
  }
  const jRepaint = () => { if (JL.layer && JL.layer.isConnected) { const b = $('.layer-body', JL.layer); if (b) b.parentElement.innerHTML = journalHTML(); } };
  const isoToday = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function jEditor(e) {
    e = e || {}; const val = e.intensity || 50;
    const sec = (n, q, inner) => `<section class="cpj-sec"><h3 class="cpj-q"><i class="cpj-n">${n}</i>${q}</h3>${inner}</section>`;
    const ex = `<div class="uj-ex">${EXLOG.map(d => { const t = urgeTone(d[2]); return `<div class="uj-exc"><div class="uj-exh"><small>${d[0]}</small><em style="background:${t[0]};color:${t[1]}">${d[2]}</em></div><b>${d[1]}</b><p>${d[3]}</p></div>`; }).join('')}</div>`;
    const lay = pushLayer(`${mdHead('')}<div class="layer-body md-body cp-body"><div class="cp-wrap cpv cpf cpj"><div class="uj-top"><h1 class="cpv-title">Urges Log</h1><button type="button" class="cpf-ic uj-aud" data-act="uj-read" aria-label="Read this page aloud" aria-pressed="false">${SVG(I_HEAD)}</button></div>
      <p class="uj-p">We’ve talked before about how urges and cravings are common in the recovery process. They are not a sign of failure. Instead, try to learn from them and from your craving triggers. Your urges are like ocean waves: they get stronger only to a certain point, then they start subsiding and fading away. You win every time you defeat an urge by not using in response. Urges only get stronger if you give in and feed them.</p>
      <p class="uj-p">To see your effort and success, keep a log of your urges and how you handle them. Here is an example log for someone who has quit using alcohol.</p>
      <h3 class="uj-h">Example log</h3>${ex}
      <h3 class="uj-h">My Urge Log</h3><p class="uj-p">Record the date, situation, intensity and coping behaviors for your urge today. In the situation space, include any thoughts or feelings that seemed to trigger the urge to use. After recording the coping behavior you used, say whether it helped and how long it took for the urge to go away. This log is saved to your Journaling, so you can review it and add to it.</p>
      ${sec(1, 'Date', `<input class="cpj-in" id="uj-date" type="date" value="${esc(e.date || isoToday())}">`)}
      ${sec(2, 'Situation / Trigger <em>(thoughts &amp; feelings)</em>', `<textarea class="cpj-ta" id="uj-sit" rows="4" placeholder="What was happening? What were you thinking or feeling?">${esc(e.situation || '')}</textarea>`)}
      ${sec(3, 'Urge Intensity <em>(1–100)</em>', `<div class="uj-int"><output id="uj-val">${val}</output><input class="uj-range" id="uj-int" type="range" min="1" max="100" value="${val}" style="--p:${val}%"><div class="uj-rl"><span>Mild</span><span>Strong</span></div></div>`)}
      ${sec(4, 'Coping Behaviors', `<textarea class="cpj-ta" id="uj-cope" rows="4" placeholder="What did you do? Did it help, and how long did it take for the urge to pass?">${esc(e.coping || '')}</textarea>`)}<button class="btn uj-save" data-act="cpj-save">Save to my log</button><div class="cpj-gap"></div></div></div>`, 'md-layer cp-layer cps-layer cpj-layer cpj-edit');
    lay._j = { id: e.id && !e.demo ? e.id : null }; return lay;
  }
  function jView(e) {
    const t = urgeTone(e.intensity);
    const foot = e.demo ? '' : `<div class="cpj-foot cpj-acts"><button class="btn" data-act="cpj-edit" data-id="${e.id}">Edit entry</button><button class="btn ghost cpj-del" data-act="cpj-del" data-id="${e.id}">Delete</button></div>`;
    const tile = (ico, k, v, bg, fg) => `<div class="cpj-tile"><span class="cpj-ti" style="background:${bg};color:${fg}">${ico}</span><small>${k}</small><b>${v}</b></div>`;
    return pushLayer(`${mdHead('')}<div class="layer-body md-body cp-body"><div class="cp-wrap cpv cpf cpj">
      <div class="cpj-vhero" style="--bg:${t[0]};--fg:${t[1]}"><span class="uj-big">${e.intensity}</span><small>${t[2]} urge · intensity out of 100</small><h1>${esc(e.situation)}</h1><span class="cpj-vd">${ic('clock', 14, 2)}${jDate(e)}</span></div>
      <div class="cpj-card cpj-quote"><h3 class="cpj-q">Coping behaviors</h3><p class="cpj-body">${esc(e.coping || 'Nothing added.').replace(/\n/g, '<br>')}</p></div>
      ${e.demo ? '<p class="cpj-note">This is an example entry.</p>' : ''}<div class="cpj-gap"></div></div></div>${foot}`, 'md-layer cp-layer cps-layer cpj-layer');
  }
  window.CP_JOURNAL = () => { try { JL.layer = pushLayer(journalHTML(), 'md-layer cp-layer cps-layer cpj-layer'); } catch (e) { } };
  const jFind = id => jAll().find(x => x.id === id);
  Object.assign(ACT, {
    'uj-read': el => {   // reads this page aloud in place, one block at a time, and highlights it
      const lay = el.closest('.layer'), syn = window.speechSynthesis; if (!syn) return toast('Audio is not available on this device');
      const stop = () => { try { syn.cancel(); } catch (e) { } lay._ujOn = 0; el.classList.remove('on'); el.setAttribute('aria-pressed', 'false'); el.innerHTML = SVG(I_HEAD); $$('.uj-say', lay).forEach(x => x.classList.remove('uj-say')); };
      if (lay._ujOn) return stop();
      const els = $$('.uj-p, .uj-h, .uj-exc, .cpj-q', lay); let k = 0; lay._ujOn = 1; lay._ujStop = stop;
      el.classList.add('on'); el.setAttribute('aria-pressed', 'true'); el.innerHTML = SVG('<path d="M9 5v14M15 5v14"/>');
      const next = () => {
        $$('.uj-say', lay).forEach(x => x.classList.remove('uj-say'));
        if (!lay._ujOn || !lay.isConnected || k >= els.length) return stop();
        const e = els[k++]; e.classList.add('uj-say'); e.scrollIntoView({ block: 'center', behavior: 'smooth' });
        const u = new SpeechSynthesisUtterance(e.innerText.replace(/\s+/g, ' ').trim()); u.rate = 0.95; u.onend = next; u.onerror = next; syn.speak(u);
      };
      const iv = setInterval(() => { if (!lay._ujOn) clearInterval(iv); else if (!lay.isConnected) { clearInterval(iv); stop(); } }, 400);
      try { syn.cancel(); } catch (e) { } next();
    },
    'cpj-new': () => jEditor(null),
    'cpj-open': el => { const e = nb().find(x => x.id === el.dataset.id), a = e && actOf(e.type); if (a) { openAct(a); load(e); } },
    'cpj-view': el => { const e = jFind(el.dataset.id); if (e) jView(e); },
    'cpj-edit': el => { const e = jbook().find(x => x.id === el.dataset.id); if (e) { popLayer(el.closest('.layer')); jEditor(e); } },
    'cpj-del': el => { S.urges = jbook().filter(x => x.id !== el.dataset.id); save(); popLayer(el.closest('.layer')); jRepaint(); toast('Entry deleted'); },
    'cpj-save': el => {
      const l = el.closest('.layer'), v = l._j, sit = $('#uj-sit', l).value.trim();
      if (!sit) { toast('Add the situation first'); $('#uj-sit', l).focus(); return; }
      const rec = { id: v.id || 'u' + Date.now().toString(36), date: $('#uj-date', l).value || isoToday(), situation: sit, intensity: +$('#uj-int', l).value || 50, coping: $('#uj-cope', l).value.trim() };
      const bk = jbook(), k = bk.findIndex(x => x.id === rec.id); if (k >= 0) bk[k] = rec; else bk.push(rec);
      save(); try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { } jRepaint(); doneSheet('Urge logged', 'Saved to your urges log');
    }
  });
  document.addEventListener('input', e => { const t = e.target; if (t && t.id === 'uj-int') { t.style.setProperty('--p', t.value + '%'); const o = document.getElementById('uj-val'); if (o) o.textContent = t.value; } });
  window.focusKey = () => 'cravings';   // today's activity is always Managing Cravings
  window.CP_ACTIVITIES = ACTS;
})();
