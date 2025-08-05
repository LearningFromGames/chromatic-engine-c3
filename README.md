# **Chromatic Engine**

**Make Games React to Your Voice\!**  
---

The Chromatic Engine is a free Construct 3 plugin that turns any microphone into a game controller. Clap to jump, shout to shoot, or hum to fly. It's like giving your game ears\!

[If you want a guided step by step with pictures and animated gifs click here for the scribe\!](https://scribehow.com/page/The_Chromatic_Engine_Guided_How_Tos__x_D4BV4UTSqYz6tpfdDF6A)

## **Quick Start (5 Minutes to Your First Voice Game)**

### **Step 1: Install the Plugin**

[Download](https://github.com/LearningFromGames/chromatic-engine-c3/releases/) the chromatic-engine.c3addon file from releases

### **Step 2: Open Construct 3**

Go to editor.construct.net

### **Step 3: Install the Addon**

Menu → View → Addon manager → Install new addon → Select the .c3addon file → Restart Construct 3

### **Step 4: Create a New Project** 

Click "New Project" → Choose "720p landscape" if you're not sure (this just sets the screen size) → Name your game something cool (you can change this later)

### **Step 5: Turn Off Worker Mode**

Look at the top-right of your screen for the "Project Bar" (it shows your game's files and settings). Click the folder icon with your game's name \- this opens your Project Properties on the left side of the screen. Find the "Advanced" section, click it to expand, then find "Use worker" and change it from "Auto" to "No"

### **Step 6: Add a Ground Sprite**

Right-click on the layout (the big white area or gray area if you are in dark mode in the center) → Insert new object → Sprite → Name it "Ground" → Draw a rectangle → Click the X to close the image editor → Place it at the bottom of your layout

### **Step 7: Add the Solid Behavior to Ground**

Click on your Ground sprite → Look at the Properties Bar (left side of screen) → Find "Behaviors" → Click "Add" → Choose "Solid" → Click "Add"

### **Step 8: Add a Player Sprite**

Right-click on the layout again → Insert new object → Sprite → Name it "PlayerSprite" (exact spelling matters\!) → Draw or import a character → Close the image editor

### **Step 9: Add Platform Behavior to Player**

Click on PlayerSprite → In the Properties Bar (still on the left) → Behaviors → Add → Platform → Add

### **Step 10: Place Player Above Ground**

In the layout (center area), drag PlayerSprite to sit on top of the Ground sprite (not inside it\!)

### **Step 11: Add the Chromatic Engine**

Right-click the layout one more time → Insert new object → ChromaticEngine → Add (it's invisible, that's normal \- it just needs to exist\!)

### **Step 12: Add Your One Event**

Look for the "Event sheet 1" tab (usually at the top of the center area) → Click it → Click "Add event":

* **Condition:** ChromaticEngine: On audio threshold crossed  
* **Action:** PlayerSprite: Simulate Platform pressing Jump

### **Step 13: Run and Test\!**

Hit the preview button (top of screen, looks like a play button) → Allow microphone access → Clap your hands → Watch your character jump\!

---

## **📊 Understanding Audio Levels**

The plugin uses decibels (dB). Think of it like being underground:

* **\-60 dB** \= Very quiet (whisper)  
* **\-40 dB** \= Normal talking  
* **\-20 dB** \= Loud talking  
* **0 dB** \= MAXIMUM VOLUME

**Remember:** Smaller negative number \= LOUDER sound\!

---

## **🛠️ Feature Reference**

Can't wait for tutorials? Here are the basics:

**Events:**

* `On Audio Threshold Crossed` \- When sound goes quiet→loud  
* `Is Audio Active` \- Check if currently making noise

**Expressions:**

* `GetAudioLevel` \- Current volume in dB  
* `GetVolumeAsPercentage` \- Returns 0-100

---

## **🐛 Quick Troubleshooting**

**Nothing happens when I clap?**

* Did you allow microphone access?  
* Is "Use worker" set to "No"?  
* Try clapping louder\!

**Character won't jump?**

* Check PlayerSprite has Platform behavior  
* Check Ground has Solid behavior  
* Make sure player is ON the ground, not inside it

---

## **📚 Want More?**

**Full Documentation:** [chromaticengine.dev](https://chromaticengine.dev)

 **The Story Behind This Plugin:** [Read on Substack](https://open.substack.com/pub/learningfromgames/p/how-many-hours-does-it-take-to-make?r=694g3m&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true)

 **89 Features Explained:** [Check the comprehensive docs on the website](http://chromaticengine.dev/docs/)

---

*Made with love, AI, and too much caffeine by Mr. B*  
 *MIT Licensed \- Free Forever*

