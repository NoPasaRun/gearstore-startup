import VideoPlayer from "@/components/simple/player/video/base";

export default function SandBox() {
    return (
    <main style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1>Live Stream GearStore</h1>
      <VideoPlayer src="/hls/stream.m3u8" />
      <div style={{ marginTop: '10px', color: 'green' }}>
        ● В эфире
      </div>
    </main>
  );
}