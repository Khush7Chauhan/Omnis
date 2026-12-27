import VideoMeetClient from "../../components/VideoMeetClient";

export default async function VideoMeetPage({
  params,
}: {
  params: Promise<{ url: string }>;
}) {
  const { url } = await params;
  return <VideoMeetClient roomCode={url} />;
}
