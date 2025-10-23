helm repo add datadog https://helm.datadoghq.com
helm repo update

# store api key in k8s secret (secure)
kubectl create secret generic datadog-secret --from-literal dd-api-key='YOUR_DATADOG_API_KEY' --namespace default

# install
helm install datadog-agent datadog/datadog \
  --set datadog.apiKeyExistingSecret=datadog-secret \
  -f datadog-values.yaml
