// Helper to configure Azure OpenAI for LangChain's ChatOpenAI
// This ensures proper Azure OpenAI configuration without conflicts

export function configureAzureOpenAI(options?: {
  endpoint?: string;
  apiKey?: string;
  deployment?: string;
  apiVersion?: string;
}) {
  const endpoint = options?.endpoint ?? process.env.AZURE_OPENAI_ENDPOINT;
  const apiKey = options?.apiKey ?? process.env.AZURE_OPENAI_KEY;
  const deployment = options?.deployment ?? process.env.AZURE_OPENAI_DEPLOYMENT;
  const apiVersion = options?.apiVersion ?? process.env.AZURE_OPENAI_API_VERSION ?? "2025-01-01-preview";

  if (!endpoint || !apiKey || !deployment) {
    // No Azure config provided — do nothing.
    return;
  }

  // Set Azure OpenAI environment variables for LangChain
  process.env.AZURE_OPENAI_ENDPOINT = process.env.AZURE_OPENAI_ENDPOINT ?? endpoint;
  process.env.AZURE_OPENAI_KEY = process.env.AZURE_OPENAI_KEY ?? apiKey;
  process.env.AZURE_OPENAI_DEPLOYMENT = process.env.AZURE_OPENAI_DEPLOYMENT ?? deployment;
  process.env.AZURE_OPENAI_API_VERSION = process.env.AZURE_OPENAI_API_VERSION ?? apiVersion;

  // Extract instance name from endpoint
  const instanceName = endpoint.match(/https:\/\/([^.]+)\.openai\.azure\.com/)?.[1] || "";
  
  // Set ALL possible environment variables that LangChain might expect for Azure
  process.env.AZURE_OPENAI_API_INSTANCE_NAME = instanceName;
  process.env.AZURE_OPENAI_API_DEPLOYMENT_NAME = deployment;
  process.env.AZURE_OPENAI_API_KEY = apiKey;
  process.env.AZURE_OPENAI_API_VERSION = apiVersion;
  
  // LangChain ChatOpenAI still expects OPENAI_API_KEY to be set
  process.env.OPENAI_API_KEY = apiKey;
  
  // Set OpenAI base URL to Azure endpoint (for Azure OpenAI compatibility)
  process.env.OPENAI_API_BASE = `${endpoint.replace(/\/+$/, "")}/openai/deployments/${deployment}`;
  process.env.OPENAI_API_TYPE = "azure";
  process.env.OPENAI_API_VERSION = apiVersion;

  // Debug: print masked key and endpoint to help trace which credentials are used
  try {
    const masked = apiKey.replace(/(.{4}).+(.{4})/, "$1***$2");
    // eslint-disable-next-line no-console
    console.log("[azureOpenAI] AZURE_OPENAI_ENDPOINT=", endpoint);
    // eslint-disable-next-line no-console
    console.log("[azureOpenAI] AZURE_OPENAI_KEY(masked)=", masked);
    // eslint-disable-next-line no-console
    console.log("[azureOpenAI] AZURE_OPENAI_DEPLOYMENT=", deployment);
    // eslint-disable-next-line no-console
    console.log("[azureOpenAI] AZURE_OPENAI_API_INSTANCE_NAME=", instanceName);
  } catch (e) {
    // ignore
  }
}

export default configureAzureOpenAI;

// Returns Azure OpenAI configuration object for direct use with LangChain's ChatOpenAI
export function getAzureModelConfig() {
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const apiKey = process.env.AZURE_OPENAI_KEY;
  const deployment = process.env.AZURE_OPENAI_DEPLOYMENT;
  const apiVersion = process.env.AZURE_OPENAI_API_VERSION ?? "2025-01-01-preview";

  if (!endpoint || !apiKey || !deployment) {
    return undefined;
  }

  // Extract instance name from endpoint
  const instanceName = endpoint.match(/https:\/\/([^.]+)\.openai\.azure\.com/)?.[1] || "";

  return {
    // Use the deployment name as the model name for Azure OpenAI
    modelName: deployment,
    // Configure for Azure OpenAI - LangChain will pick up from environment
    useAzure: true,
    instanceName: instanceName,
    deploymentName: deployment,
    apiVersion: apiVersion,
  } as const;
}
