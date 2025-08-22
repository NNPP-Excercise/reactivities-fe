import { Grid2, Typography } from "@mui/material";
import ActivityDetailsHeader from "./ActivityDetailsHeader";
import ActivityDetailsChat from "./ActivityDetailsChat";
import ActivityDetailsInfo from "./ActivityDetailsInfo";
import ActivityDetailsSidebar from "./ActivityDetailsSidebar";
import { useParams } from "react-router";
import { useActivities } from "@/libs/hooks/useActivities";
import { LoadingWrapper } from "@/shared/components/IsLoadinWrapper";

export default function ActivityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { activity, isLoadingActivity } = useActivities(id);

  if (!activity && !isLoadingActivity) return <Typography>Activity not found</Typography>;

  return (
    <LoadingWrapper loading={isLoadingActivity} loadingText="Loading activity..." variant="inline">
      <Grid2 container spacing={3}>
        <Grid2 size={8}>
          {activity && <ActivityDetailsHeader activity={activity} />}
          {activity && <ActivityDetailsInfo activity={activity} />}
          <ActivityDetailsChat />
        </Grid2>
        <Grid2 size={4}>
          {activity && <ActivityDetailsSidebar activity={activity} />}
        </Grid2>
      </Grid2>
    </LoadingWrapper>
  );
}
