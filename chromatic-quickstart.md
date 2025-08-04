#  **Chromatic Engine**

# **Make Games React to Your Voice\!**

---

## **What is the Chromatic Engine?**

The Chromatic Engine lets your Construct 3 games listen to sounds from your microphone\! You can make characters jump when you clap, grow when you shout, or dance to your music. It's like giving your game ears\! 

##  **Quick Start Guide**

### **Complete Setup for Your First Voice Game**

#### **Objects You Need:**

1. **PlayerSprite** (Sprite)  
   * Behavior: Platform  
2. **Ground** (Sprite)  
   * Behavior: Solid  
3. **ChromaticEngine** (Plugin object)

#### **Layout Setup:**

* Put the `Ground` sprite at the bottom  
* Put the `PlayerSprite` on top of the ground (thank you to Edward for this patch)  
* ChromaticEngine is invisible like the clowns that speak to me, it just needs to live in the objects list like they live in my haunted dreams.  

### **Step 1: Create Your Game Objects**

1. Add a **Sprite** object and name it `PlayerSprite`  
   * Give it the **Platform** behavior  
   * Draw or import a character image  
2. Add another **Sprite** object and name it `Ground`  
   * Give it the **Solid** behavior  
   * Make it a long rectangle for the player to stand on  
   * Place it at the bottom of your layout  
3. Place your `PlayerSprite` above the `Ground`

### **Step 2: Add the Audio Objects**

1. Add the **Chromatic Engine** object to your project  
2. Add the **Audio** object (you need this too\!)  
3. Add the **User Media** object (this asks for microphone permission)

### **Step 3: Set Up Your Events**

First, change one setting:

1. Go to **Project Properties** (in the Properties panel)  
2. Click **Advanced** section  
3. Find **"Use worker"** and set it to **"No"**

Then add just ONE event:

🔵 ChromaticEngine: On audio threshold crossed

→ PlayerSprite: Simulate Platform pressing Jump

That's it\! The plugin handles everything else automatically\! 🎉

**Note:** If you're not on HTTPS or need special setup, check the full documentation for the manual method.

### **Step 4: Test Your Voice-Controlled Game\!**

⚠️ **IMPORTANT**: When you run the game, your browser will ask for microphone permission. **You MUST click "Allow" or your game won't hear anything\!** ⚠️

1. Run your game  
2. **Click "Allow" when the browser asks for microphone access**  
3. Clap your hands \- your character should jump\!  
4. Try shouting "JUMP\!" \- it should work too\!  Do NOT shout “Excelsior” because that’s kind of Stan Lee’s thing and you shouldn’t be a copy cat.  

## **Want More? Check Out Edward's Demo**

Got the basics down? Cool.

**Want to see someone go completely unhinged with just audio input?**

Edward Ville from ShovelWare Inc. made a whole game using ONLY grunting: **GRUNT OF WAR: Stoic Dad Simulator** 🪓

*(coming soon)\[**WATCH EDWARD'S TUTORIAL**\] → Learn how one developer turned microphone grunts into a full wood-chopping simulator with included inscrutable father for free.* 

⚠️ **Fair warning: You'll never look at voice input the same way** ⚠️

## **🎮 Cool Things You Can Make**

### **1\. Voice-Controlled Platformer**

* Clap to jump  
* Shout to break blocks  
* Hum to float

### **2\. Musical Art Generator**

* Different volumes create different colors  
* Sustained sounds draw lines  
* Silence clears the canvas

### **3\. Rhythm Game**

* Hit notes by clapping at the right time  
* Match the volume of the music  
* Create crescendos and decrescendos

## **📊 Understanding Audio Levels**

The Chromatic Engine measures sound in **decibels (dB)**. Here's the tricky part: decibels use negative numbers, and **the closer to zero, the louder it is\!**

Think of it like being underground:

* **\-60 dB** \= 60 floors underground (super quiet, like a whisper from across the room)  
* **\-40 dB** \= 40 floors underground (normal talking)  
* **\-20 dB** \= 20 floors underground (loud talking)  
* **\-10 dB** \= 10 floors underground (shouting)  
* **0 dB** \= Ground level (MAXIMUM VOLUME\!)

🎯 **Quick Rule**: Smaller negative number \= LOUDER sound\!

## **🎯 Easy Calibration**

The Easy Calibrate feature helps your game work in any environment:

🔵 Keyboard: On key C pressed

→ ChromaticEngine: Easy Calibrate (1 second quiet, 2 seconds loud)

🔵 ChromaticEngine: On Easy-Cal Quiet

→ Text: Set text to "Shhh... be quiet\!"

🔵 ChromaticEngine: On Easy-Cal Loud  

→ Text: Set text to "Now make some noise\!"

🔵 ChromaticEngine: On Calibration Complete

→ ChromaticEngine: Apply Suggested Threshold

→ Text: Set text to "Ready to play\!"

You're absolutely right\! Let me fix that and keep just the essential creative features:

## **🛠️ Feature Reference**

### **Basic Controls**

#### **Making Things Happen**

* **On Audio Threshold Crossed** \- Triggers when sound goes from quiet to loud  
  * Perfect for: Jump actions, shooting, any one-time action

  #### **Checking Sound Levels**

* **Get Audio Level** \- Returns current volume in dB  
  * Use for: Debug text, volume meters  
* **Is Audio Active** \- Returns 1 if loud, 0 if quiet  
  * Use for: Continuous actions while making noise

  ### **Volume Tools**

  #### **Visual Feedback**

* **Get Volume as Percentage** \- Returns 0-100  
  * Use for: Progress bars, scaling sprites  
* **Map Volume to Scale** \- Maps volume to any number range  
  * Example: `Map Volume to Scale(0.5, 2)` makes sprites grow from half to double size

  ### **Creative Features**

  #### **Easy Calibration**

* **Easy Calibrate** \- Measures quiet then loud to set perfect threshold  
* **On Easy-Cal Quiet** \- Triggers when quiet phase starts  
  * Use this to show: "Shhh... be quiet\!"  
* **On Easy-Cal Loud** \- Triggers when loud phase starts  
  * Use this to show: "Now make some noise\!"  
* **Apply Suggested Threshold** \- Uses the calibration result

  #### **Sustained Input**

* **Get Sustained Input Duration** \- How long you've been making noise (in milliseconds)  
* **On Sustained Input Start** \- Triggers when you START holding a sound  
* **On Sustained Input End** \- Triggers when you STOP holding a sound  
  * Use for: Charging attacks, held notes, building power

  #### **Volume Trends**

* **On Crescendo** \- Triggers when volume is getting louder over time  
* **On Decrescendo** \- Triggers when volume is getting quieter over time  
  * Use for: Musical games, emotion detection, conducting

  ### **Control**

* **Pause/Resume Monitoring** \- Turn listening on/off  
  * Use for: Mute button, menus, cutscenes

## **💡 Pro Tips**

1. **Test in Different Rooms**: What works in a quiet bedroom might not work in a noisy classroom\!

**Use Visual Feedback**: Always show the current volume level so players know if their mic is working:

 🔵 Every tick

→ DebugText: Set text to "Volume: " & round(ChromaticEngine.GetVolumeAsPercentage) & "%"

2. 

**Add a Mute Button**: Let players pause monitoring when they need to:

 🔵 Keyboard: On key M pressed    // Pause if loud environments

→ 🔷 ChromaticEngine: Is Monitoring Paused

  → ChromaticEngine: Resume Monitoring

→ 🔷 Else

  → ChromaticEngine: Pause Monitoring

3.  **Note**: The 🔷 marks show **sub-conditions** (extra checks)

4. **Start with Easy Calibrate**: It makes your game work anywhere\!

## **🐛 Troubleshooting**

**"My character won't jump\!"**

* Make sure `PlayerSprite` has the **Platform** behavior  
* Make sure `Ground` has the **Solid** behavior  
* Check that `PlayerSprite` is placed above the `Ground` (not inside it\!)  
* Try clapping louder or using Easy Calibrate

**"My game doesn't react to sound\!"**

* Check if you allowed microphone access  
* Make sure you added all objects (ChromaticEngine, Audio, UserMedia)  
* Look for typos in your event sheet  
* Try the Easy Calibrate feature

**"It triggers too much/too little\!"**

* Use Easy Calibrate first (press C key in the example)  
* Or manually adjust: `Set Audio Threshold` (try \-35 for normal rooms)

**"The character jumps slowly after I clap\!"**

* Lower the smoothing: `Set Smoothing Level to 0.1`  
* For jumping games, you want fast response (0.1 or lower)  
* For drawing/art games, higher smoothing (0.7) looks nicer

**"The volume jumps around too much\!"**

* Increase smoothing: `Set Smoothing Level to 0.7`  
* This is better for gradual changes, not jumping

**"I get an error about Platform behavior\!"**

* Right-click `PlayerSprite` → Behaviors → Add Platform  
* Make sure it's spelled exactly `PlayerSprite` (capital P, capital S)

## **🎉 Challenge Ideas**

1. **Quiet Game**: Make a stealth game where you must stay below \-40 dB  
2. **Scream-Powered Racing**: The louder you are, the faster you go\!  
3. **Voice Orchestra**: Different volume levels play different instruments  
4. **Emotion Detector**: Use crescendos/decrescendos to show happy/sad

Remember: The best games are the ones that surprise people. What can YOU make with sound? 🚀

---

## **👩‍🏫 Quick Teacher Tips**

**Before Class:**

* Test microphone permissions on school computers  
* Have a backup demo ready in case of tech issues

**During Introduction (5 minutes):**

1. Show the decibel scale with a visual meter  
2. Do a "Quiet-Loud" demo: Have the class be silent, then all clap together to see the meter spike  
3. Explain: "Negative numbers closer to zero \= LOUDER"

**Common Student Issues:**

* Forgot to click "Allow" → Red warning in the guide helps\!  
* Character won't jump → Check Platform behavior on PlayerSprite  
* Too sensitive/not sensitive → Use Easy Calibrate (press C)

**Quick Challenges:**

* "Make it only jump on VERY loud claps"  
* "Make the character grow with volume"  
* "Add a double-clap to shoot"

