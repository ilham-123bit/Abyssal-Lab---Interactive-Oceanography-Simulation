export const lessons = [
  {
    title: 'Awaken the Ridge', location: 'Ridge flank', term: 'Tidal current',
    intro: 'Tides do more than raise and lower the sea surface. They also push water sideways. Ahead is a ridge, a long mountain on the seafloor.',
    demo: 'Switch on the flow markers. Follow the arrows on the side of the ridge the water reaches first.',
    demoAction: 'Show the current',
    demoResult: 'The markers move from left to right. On the first slope their arrows tilt upward. On the far slope they tilt down.',
    prediction: 'If the current gets stronger, what happens to the upward push on the first slope?',
    choices: ['It gets stronger', 'It gets weaker', 'It stays the same'], answer: 0,
    hint: 'Think about the same slope with more water rushing over it.',
    challenge: 'Why can a ridge help make an underwater wave?',
    challengeChoices: ['It pushes passing water and displaces the boundary between layers', 'It changes the Moon’s pull', 'It blocks all flow through the ocean'], challengeAnswer: 0,
    explanation: 'Water has to move up and over the ridge. If the ocean is layered, this motion can disturb the boundary and send a wave along it. The arrows show peak tidal flow and the initial push. The travelling wave in this lesson is illustrative.'
  },
  {
    title: 'Build an Invisible Ocean', location: 'Layered water column', term: 'Stratification',
    intro: 'Two equal cups of water can weigh different amounts. The heavier one is denser. Here the denser water settles below the lighter water.',
    demo: 'Separate the layers to see where an underwater wave can travel. You can mix them again to compare.',
    demoAction: 'Separate the layers',
    demoResult: 'The bright line marks where lighter water meets denser water. When water stays arranged in layers, we call it stratification. Try mixing again to make the boundary disappear.',
    prediction: 'With the same layer depths, will a bigger density difference make the boundary wave travel faster or slower?',
    choices: ['Slower', 'Faster', 'At the same speed'], answer: 1,
    hint: 'A bigger density difference pulls a displaced boundary back more strongly.',
    challenge: 'You see the same wave feature pass two stations. How can you estimate its speed?',
    challengeChoices: ['Divide the time by the depth', 'Measure the speed of the boat', 'Divide the distance between stations by the time between detections'], challengeAnswer: 2,
    explanation: 'A bigger density difference gives the boundary a stronger pull back toward its resting position. The probe experiment times one feature on a prescribed model wave and uses distance divided by elapsed time.'
  },
  {
    title: 'Chase the Solitary Wave', location: 'Receiver range', term: 'Solitary wave',
    intro: 'Watch for one broad dip moving along the boundary between water layers. A wave that travels as a single pulse like this is called a solitary wave.',
    demo: 'Send a practice pulse. It bends the boundary downward as it travels. Follow the moving marker at the centre of the dip.',
    demoAction: 'Send a practice pulse',
    demoResult: 'A receiver is a stationary sensor. When the centre of the dip passes it, the boundary at that sensor is at its deepest. The clock shows model time.',
    prediction: 'The same pulse leaves the same site. If you move the receiver farther away, when will the centre arrive?',
    choices: ['Earlier', 'At the same time', 'Later'], answer: 2,
    hint: 'The pulse travels at the same speed. Compare the distances.',
    challenge: 'Which point on a receiver’s depth record marks the centre of this depression wave?',
    challengeChoices: ['The first point on the trace', 'The deepest point on the trace', 'The shallowest point on the trace'], challengeAnswer: 1,
    explanation: 'At the same speed, travelling farther takes longer. The model follows an idealised depression pulse. At the receiver the deepest point marks the centre of the dip.'
  },
  {
    title: 'Break the Wave', location: 'Shear layer', term: 'Velocity shear',
    intro: 'Two water layers can slide past each other at different speeds. The change in speed across the boundary is called velocity shear.',
    demo: 'Compare the arrow lengths. Then speed up the lower layer and look at what happens near the boundary.',
    demoAction: 'Show the two currents',
    demoResult: 'The arrows show how fast the layers move. With a large enough speed difference, disturbances can grow near the boundary. The curls are an illustration of what an unstable flow can look like.',
    prediction: 'Keep the water layers the same. What does a bigger speed difference do to the chance of shear instability in this model?',
    choices: ['Makes instability more possible', 'Makes instability less possible', 'Makes no difference'], answer: 0,
    hint: 'A bigger difference in speed means stronger shear.',
    challenge: 'The model flags that shear instability is possible. What can you conclude?',
    challengeChoices: ['All the water has mixed', 'The ocean surface is rising', 'Disturbances may grow, but the flag gives no mixing rate'], challengeAnswer: 2,
    explanation: 'The Richardson number (Ri) compares the stabilising effect of density layers with the effect of shear. Below 0.25, shear instability is possible under the model assumptions. The flag cannot tell us whether mixing actually occurred or how fast it occurred.'
  },
  {
    title: 'Become an Oceanographer', location: 'Independent survey', term: 'Controlled experiment',
    intro: 'It’s your turn to lead. You can investigate how current strength changes the push over a ridge, or how density difference changes a wave’s speed.',
    demo: 'Look at the survey station. In a fair comparison, change one setting and leave the other settings fixed.',
    demoAction: 'Inspect the survey site',
    demoResult: 'You will use three settings of the same variable. That gives you more evidence for a trend than one comparison.',
    prediction: 'To isolate the effect of your chosen setting, what should you do to the other controls?',
    choices: ['Change them all together', 'Keep them the same', 'Change them randomly'], answer: 1,
    hint: 'If two settings change, you may have trouble telling which one caused the result.',
    challenge: 'Which result best supports a trend?',
    challengeChoices: ['Three controlled runs with a consistent direction of change', 'One run with the largest number', 'Three runs in which both settings changed'], challengeAnswer: 0,
    explanation: 'A controlled experiment varies one input and measures the same outcome each time. Compare the numbers from your three runs and name what stayed fixed before drawing a conclusion.'
  }
];
