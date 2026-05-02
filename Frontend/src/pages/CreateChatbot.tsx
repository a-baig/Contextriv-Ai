import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MdDeleteForever } from "react-icons/md";
import { CheckCircle2, XCircle, FileText, ArrowRight } from "lucide-react"; 

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Field,
  FieldLabel,
  FieldError,
  FieldDescription,
} from "@/components/ui/field"; 
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { ROUTES } from "@/utils/routes";
import { useCreateChatbot } from "@/hooks/useChatbotMutations";
import {
  CREATE_CHATBOT_SCHEMA,
  CREATE_CHATBOT_SCHEMA_DEFAULT_VALUES,
  type CreateChatbotFormValues,
} from "@/zodSchemas/chatbot-schema";

type ReportProcessed = { filename: string; size: number; chunks: number; status: "success" };
type ReportFailed = { filename: string; size: number; status: "failed"; reason: string };
type CreationReport = {
  total_chunks: number;
  processed: ReportProcessed[];
  failed: ReportFailed[];
};

const CreateChatbotPage = () => {
  const { mutateAsync: createChatbot, isPending } = useCreateChatbot();
  const navigateTo = useNavigate();

  const [files, setFiles] = useState<File[]>([]);
  
  const [creationResult, setCreationResult] = useState<{
    chatbotId: string;
    report: CreationReport;
  } | null>(null);

  const form = useForm<CreateChatbotFormValues>({
    resolver: zodResolver(CREATE_CHATBOT_SCHEMA),
    defaultValues: CREATE_CHATBOT_SCHEMA_DEFAULT_VALUES,
  });

  const onSubmit = async (values: CreateChatbotFormValues) => {
    const formData = new FormData();
    
    formData.append("name", values.name);
    formData.append("description", values.description || "");
    formData.append("systemPrompt", values.systemPrompt || "");
    formData.append("model", values.model || "");
    formData.append("provider", values.provider || "");
    formData.append("embeddingModel", values.embeddingModel || "");
    formData.append("retrievalCount", values.retrievalCount.toString());
    formData.append("temperature", values.temperature.toString());
    formData.append("isActive", values.isActive.toString());

    const validUrls = values.accessUrls?.filter(url => url.trim() !== "") || [];
    formData.append("accessUrls", JSON.stringify(validUrls));

    files.forEach((file) => {
      formData.append("documents", file);
    });

    try {
      const response = await createChatbot(formData);
      
      if (response?.chatbotId && response?.report) {
        form.reset();
        setFiles([]);
        
        setCreationResult({
          chatbotId: response.chatbotId,
          report: response.report,
        });
      }
    } catch (error) {
      console.error("Creation failed", error);
    }
  };

  if (creationResult) {
    const { chatbotId, report } = creationResult;
    
    return (
      <div className="flex h-full flex-col items-center justify-center overflow-y-auto p-6">
        <div className="w-full max-w-2xl rounded-xl border border-black/10 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-zinc-950">
          
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
              <CheckCircle2 size={32} className="text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-black dark:text-white">Chatbot Created!</h2>
            <p className="mt-2 text-black/60 dark:text-white/60">
              Your chatbot and vector knowledge base have been initialized.
              <br/> Total vector chunks created: <strong className="text-black dark:text-white">{report.total_chunks}</strong>
            </p>
          </div>

          <div className="flex flex-col gap-6">
            {report.processed?.length > 0 && (
              <div>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-black/50 dark:text-white/50">
                  Successfully Ingested ({report.processed.length})
                </h3>
                <ul className="flex flex-col gap-2">
                  {report.processed.map((file, idx) => (
                    <li key={idx} className="flex items-center gap-3 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm dark:border-green-900/50 dark:bg-green-950/20">
                      <FileText size={18} className="text-green-600 dark:text-green-400" />
                      <div className="flex flex-1 flex-col overflow-hidden">
                        <span className="truncate font-medium text-green-900 dark:text-green-300">{file.filename}</span>
                        <span className="text-xs text-green-700/70 dark:text-green-400/70">
                          {file.chunks} chunks generated
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {report.failed?.length > 0 && (
              <div>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-red-500/70">
                  Failed to Ingest ({report.failed.length})
                </h3>
                <ul className="flex flex-col gap-2">
                  {report.failed.map((file, idx) => (
                    <li key={idx} className="flex items-start gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm dark:border-red-900/50 dark:bg-red-950/20">
                      <XCircle size={18} className="mt-0.5 shrink-0 text-red-500" />
                      <div className="flex flex-1 flex-col overflow-hidden">
                        <span className="truncate font-medium text-red-900 dark:text-red-300">{file.filename}</span>
                        <span className="mt-1 text-xs text-red-700/80 dark:text-red-400/80">
                          Reason: {file.reason}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="mt-8 flex justify-center">
            <Button 
              onClick={() => navigateTo(ROUTES.singleChatbot?.replace(":chatbotId", chatbotId) || `/chatbots/${chatbotId}`)}
              className="w-full sm:w-auto gap-2 bg-black text-white hover:bg-black/80 dark:bg-white dark:text-black dark:hover:bg-white/80"
            >
              Continue to Settings <ArrowRight size={16} />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4 pb-8">
        
        <div className="sticky top-0 z-50 flex h-16 items-center border-b border-black/10 bg-white/80 px-6 backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/80">
          <h2 className="text-lg font-semibold text-black dark:text-white">
            Create new chatbot
          </h2>

          <div className="mr-0 ml-auto flex items-center gap-4">
            <Controller
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <div className="flex flex-row items-center space-x-2">
                  <div className={`h-2.5 w-2.5 rounded-full ${field.value ? "bg-green-500" : "bg-red-500"}`} />
                  <span className="text-sm font-medium text-black dark:text-white">
                    {field.value ? "Active" : "Inactive"}
                  </span>
                  <button
                    type="button"
                    onClick={() => field.onChange(!field.value)}
                    className="relative inline-flex h-5 w-9 items-center rounded-full bg-black/20 transition-colors focus:outline-none dark:bg-white/20"
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                        field.value ? "translate-x-4.5 bg-green-500" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              )}
            />

            <Button
              type="submit"
              disabled={isPending}
              className="border border-black/20 bg-black text-white hover:bg-black/80 dark:border-white/20 dark:bg-white dark:text-black dark:hover:bg-white/80"
            >
              {isPending ? "Saving..." : "Save Chatbot"}
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-10 px-6 py-4">
          
          <div className="flex flex-col gap-4">
            <div>
              <h3 className="text-xl font-semibold text-black dark:text-white">Basic Details</h3>
              <p className="text-sm font-normal text-black/60 dark:text-white/60">
                Name and describe your chatbot. These details are not shown to end users.
              </p>
              <hr className="mt-4 border-black/10 dark:border-white/10" />
            </div>
            
            <Field>
              <FieldLabel htmlFor="name" className="text-black dark:text-white">Name</FieldLabel>
              <Input
                id="name"
                className="border-black/20 bg-transparent text-black dark:border-white/20 dark:text-white"
                placeholder="Enter chatbot name"
                {...form.register("name")}
              />
              {form.formState.errors.name && (
                <FieldError>{form.formState.errors.name.message}</FieldError>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="description" className="text-black dark:text-white">Description</FieldLabel>
              <Textarea
                id="description"
                className="h-24 resize-none border-black/20 bg-transparent text-black dark:border-white/20 dark:text-white"
                placeholder="Optional description"
                {...form.register("description")}
              />
              {form.formState.errors.description && (
                <FieldError>{form.formState.errors.description.message}</FieldError>
              )}
            </Field>

            <Controller
              control={form.control}
              name="accessUrls"
              render={({ field }) => (
                <Field>
                  <FieldLabel className="text-black dark:text-white">Authorized Website URLs</FieldLabel>
                  <FieldDescription className="text-xs text-black/60 dark:text-white/60">
                    Where is this chatbot allowed to function?
                  </FieldDescription>
                  
                  <div className="flex flex-col gap-2 mt-2">
                    {field.value?.map((url: string, index: number) => (
                      <div key={index} className="flex items-center gap-2">
                        <Input
                          className="border-black/20 bg-transparent text-black dark:border-white/20 dark:text-white"
                          placeholder="https://yourwebsite.com"
                          value={url}
                          onChange={(e) => {
                            const updated = [...field.value];
                            updated[index] = e.target.value;
                            field.onChange(updated);
                          }}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            const updated = field.value.filter((_, i) => i !== index);
                            field.onChange(updated);
                          }}
                        >
                          <MdDeleteForever size={24} className="text-red-500" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      className="w-fit border-black/20 dark:border-white/20 dark:text-white"
                      onClick={() => field.onChange([...field.value, ""])}
                    >
                      + Add URL
                    </Button>
                  </div>
                  {form.formState.errors.accessUrls && (
                    <FieldError>{form.formState.errors.accessUrls.message}</FieldError>
                  )}
                </Field>
              )}
            />
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <h3 className="text-xl font-semibold text-black dark:text-white">Personalization</h3>
              <p className="text-sm font-normal text-black/60 dark:text-white/60">
                Configure how your model behaves.
              </p>
              <hr className="mt-4 border-black/10 dark:border-white/10" />
            </div>

            <Field>
              <FieldLabel htmlFor="systemPrompt" className="text-black dark:text-white">System Prompt</FieldLabel>
              <Textarea
                id="systemPrompt"
                className="h-40 resize-none border-black/20 bg-transparent text-black dark:border-white/20 dark:text-white"
                placeholder="You are a helpful assistant..."
                {...form.register("systemPrompt")}
              />
              {form.formState.errors.systemPrompt && (
                <FieldError>{form.formState.errors.systemPrompt.message}</FieldError>
              )}
            </Field>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Field>
                <FieldLabel htmlFor="model" className="text-black dark:text-white">LLM Model</FieldLabel>
                <Input
                  id="model"
                  className="border-black/20 bg-transparent text-black dark:border-white/20 dark:text-white"
                  {...form.register("model")}
                />
                {form.formState.errors.model && <FieldError>{form.formState.errors.model.message}</FieldError>}
              </Field>

              <Field>
                <FieldLabel htmlFor="provider" className="text-black dark:text-white">LLM Provider</FieldLabel>
                <Input
                  id="provider"
                  className="border-black/20 bg-transparent text-black dark:border-white/20 dark:text-white"
                  {...form.register("provider")}
                />
                {form.formState.errors.provider && <FieldError>{form.formState.errors.provider.message}</FieldError>}
              </Field>

              <Field>
                <FieldLabel htmlFor="temperature" className="text-black dark:text-white">Temperature (0-2)</FieldLabel>
                <Input
                  id="temperature"
                  className="border-black/20 bg-transparent text-black dark:border-white/20 dark:text-white"
                  type="number"
                  step="0.1"
                  {...form.register("temperature", { valueAsNumber: true })}
                />
                {form.formState.errors.temperature && <FieldError>{form.formState.errors.temperature.message}</FieldError>}
              </Field>

              <Field>
                <FieldLabel htmlFor="retrievalCount" className="text-black dark:text-white">Retrieval Count</FieldLabel>
                <Input
                  id="retrievalCount"
                  className="border-black/20 bg-transparent text-black dark:border-white/20 dark:text-white"
                  type="number"
                  {...form.register("retrievalCount", { valueAsNumber: true })}
                />
                {form.formState.errors.retrievalCount && <FieldError>{form.formState.errors.retrievalCount.message}</FieldError>}
              </Field>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
              <Controller
                control={form.control}
                name="embeddingModel"
                render={({ field }) => (
                  <Field>
                    <FieldLabel className="text-black dark:text-white">Embedding Model</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="border-black/20 bg-transparent text-black dark:border-white/20 dark:text-white">
                        <SelectValue placeholder="Select model" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text-embedding-3-small">text-embedding-3-small</SelectItem>
                        <SelectItem value="all-MiniLM-L6-v2">all-MiniLM-L6-v2</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <h3 className="text-xl font-semibold text-black dark:text-white">Data Files</h3>
              <p className="text-sm font-normal text-black/60 dark:text-white/60">
                Upload PDFs to ingest into your chatbot's knowledge base.
              </p>
              <hr className="mt-4 border-black/10 dark:border-white/10" />
            </div>

            <div>
              <label className="mt-3 flex h-24 w-full cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-black/20 bg-black/5 text-black/60 transition-colors hover:border-black/40 hover:bg-black/10 dark:border-white/30 dark:bg-white/5 dark:text-white/60 dark:hover:border-white/50 dark:hover:bg-white/10">
                <span className="mb-1 text-3xl font-bold">+</span>
                <span className="text-sm">Add PDFs</span>
                <input
                  type="file"
                  accept="application/pdf"
                  multiple
                  className="hidden"
                  onChange={(e) =>
                    setFiles((prev) => [
                      ...prev,
                      ...Array.from(e.target.files || []),
                    ])
                  }
                />
              </label>

              {files.length > 0 && (
                <ul className="mt-4 flex flex-col gap-2">
                  {files.map((file, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between rounded-md border border-black/10 bg-black/5 px-4 py-3 text-sm text-black dark:border-white/20 dark:bg-white/10 dark:text-white"
                    >
                      <span className="truncate">{file.name}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setFiles((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        className="ml-4 font-medium text-red-600 hover:text-red-500 dark:text-red-400 dark:hover:text-red-300"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

        </div>
      </form>
    </div>
  );
};

export default CreateChatbotPage;