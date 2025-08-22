import { Grid2, Typography } from "@mui/material";
import { useParams } from "react-router";
import { useProfile } from "@/libs/hooks/useProfile";
import { LoadingWrapper } from "@/shared/components/IsLoadinWrapper";

import ProfileHeader from "./ProfileHeader";
import ProfileContent from "./ProfileContent";

export default function ProfilePage() {
  const { id } = useParams();
  const { profile, isLoadingProfile } = useProfile(id);

  if (!profile && !isLoadingProfile) return <Typography>Profile not found</Typography>;

  return (
    <LoadingWrapper loading={isLoadingProfile} loadingText="Loading profile..." variant="inline">
      <Grid2 container>
        <Grid2 size={12}>
          {profile && <ProfileHeader profile={profile} />}
          <ProfileContent />
        </Grid2>
      </Grid2>
    </LoadingWrapper>
  );
}
