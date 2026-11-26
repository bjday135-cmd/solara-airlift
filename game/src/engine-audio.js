export function engineAudio(){
  let audio, motor, overtone, volume;
  let muted=true;
  function toggle(){
    muted=!muted;
    if(!muted&&!audio){
      audio=new AudioContext();
      motor=audio.createOscillator();
      overtone=audio.createOscillator();
      volume=audio.createGain();
      const filter=audio.createBiquadFilter();
      motor.type='triangle';
      overtone.type='sawtooth';
      filter.type='lowpass';
      filter.frequency.value=142;
      volume.gain.value=0;
      motor.connect(filter);
      overtone.connect(filter);
      filter.connect(volume).connect(audio.destination);
      motor.start();
      overtone.start();
    }
    if(!muted) audio.resume();
    return muted;
  }
  function update(power,running){
    if(!audio) return;
    const t=audio.currentTime;
    motor.frequency.setTargetAtTime(23+power*38,t,.12);
    overtone.frequency.setTargetAtTime(46+power*76,t,.15);
    volume.gain.setTargetAtTime(muted||!running?0:.013+power*.04,t,.11);
  }
  return {toggle,update};
}
