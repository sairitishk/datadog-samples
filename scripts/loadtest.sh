#!/bin/bash
BACKEND_URL=http://$(kubectl get svc backend -o jsonpath='{.spec.clusterIP}'):3000

# curl-based loop: send 1 request per 0.2s
while true; do
  # random order id
  ORDER_ID=$RANDOM
  curl -s -X POST "$BACKEND_URL/api/checkout" -H "Content-Type: application/json" -d "{\"id\":$ORDER_ID, \"amount\":10}" >/dev/null &
  sleep 0.2
done
