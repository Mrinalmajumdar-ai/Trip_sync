#!/usr/bin/env bash
# TripSync India — Concurrent Double-Booking Test (curl)
# Usage:
#   Local:    bash tests/test-concurrency.sh
#   Deployed: bash tests/test-concurrency.sh https://<your-render-service>.onrender.com/api
#         or: BASE_URL=https://<your-render-service>.onrender.com/api bash tests/test-concurrency.sh

RAW_BASE_URL="${1:-${BASE_URL:-http://localhost:5000/api}}"
BASE_URL="${RAW_BASE_URL%/}"
PAYLOAD='{"itemId":"stay-1","roomId":"stay-1-rm-4","checkInDate":"2027-02-10","checkOutDate":"2027-02-12"}'

echo "Target API: $BASE_URL"
echo "Firing 2 parallel hold requests for last available room (stay-1-rm-4)..."
curl -s -w "\nHTTP:%{http_code}\n" -X POST "$BASE_URL/holds" -H "Content-Type: application/json" -d "$PAYLOAD" > /tmp/ts_race_1.out &
PID1=$!
curl -s -w "\nHTTP:%{http_code}\n" -X POST "$BASE_URL/holds" -H "Content-Type: application/json" -d "$PAYLOAD" > /tmp/ts_race_2.out &
PID2=$!

wait $PID1 $PID2
echo "=== Response 1 ===" && cat /tmp/ts_race_1.out
echo "=== Response 2 ===" && cat /tmp/ts_race_2.out

HOLD_TOKEN=$(grep -oE '"holdToken":"[^"]+"' /tmp/ts_race_1.out /tmp/ts_race_2.out | head -n 1 | cut -d'"' -f4)
if [ -n "$HOLD_TOKEN" ]; then
  echo "Releasing winning test hold $HOLD_TOKEN..."
  curl -s -X DELETE "$BASE_URL/holds/$HOLD_TOKEN"
  echo ""
fi
