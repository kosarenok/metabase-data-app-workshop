import { defineAction } from "@metabase/embedding-sdk-react/data-app";

import { barriVotes } from "./metabase.schema";

// "I'd live here": inserts one row into room.barri_votes.
// id, created_by and created_at are filled by the database.
export const castVote = defineAction({
  entityId: "cULnM6ixTO1uBBoD6o57F",
  kind: "row/create",
  table: barriVotes,
});
