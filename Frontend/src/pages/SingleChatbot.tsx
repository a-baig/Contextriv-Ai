import { useState } from "react";
import { useParams } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Copy } from "lucide-react";
import { MdDeleteForever } from "react-icons/md";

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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { useChatbot } from "@/hooks/useChatbots";
import { useUpdateChatbot } from "@/hooks/useChatbotMutations";
import {
  CREATE_CHATBOT_SCHEMA,
  CREATE_CHATBOT_SCHEMA_DEFAULT_VALUES,
  type CreateChatbotFormValues,
} from "@/zodSchemas/chatbot-schema";
import { toast } from "react-toastify";

const SingleChatbot = () => {
  const { chatbotId } = useParams();
  const [isEmbedOpen, setIsEmbedOpen] = useState(false);
  
  const [newFiles, setNewFiles] = useState<File[]>([]);

  const { data: chatbotData, isLoading } = useChatbot(chatbotId);
  const { mutate: updateChatbot, isPending: isUpdating } = useUpdateChatbot();

  const form = useForm<CreateChatbotFormValues>({
    resolver: zodResolver(CREATE_CHATBOT_SCHEMA),
    defaultValues: CREATE_CHATBOT_SCHEMA_DEFAULT_VALUES,
    values: chatbotData ? {
      name: chatbotData.name,
      description: chatbotData.description || "",
      systemPrompt: chatbotData.llmConfig?.systemPrompt || "You are a helpful assistant.",
      model: chatbotData.llmConfig?.model || "gemma-4-26b-a4b-it",
      provider: chatbotData.llmConfig?.provider || "gemini",
      temperature: chatbotData.llmConfig?.temperature ?? 0.5,
      embeddingModel: chatbotData.ragConfig?.embeddingModel || "all-MiniLM-L6-v2",
      retrievalCount: chatbotData.ragConfig?.retrievalCount ?? 5,
      isActive: chatbotData.isActive || false,
      accessUrls: chatbotData.accessUrls?.length > 0 ? chatbotData.accessUrls : [""],
    } : undefined,
  });

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center p-10 text-black/60 dark:text-white/60">
        <h2>Loading Chatbot Data...</h2>
      </div>
    );
  }

  if (!chatbotData) {
    return <div className="p-10 text-red-500">Failed to load chatbot.</div>;
  }

  const existingFiles = chatbotData.files || [];

  const onSubmit = (values: CreateChatbotFormValues) => {
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("description", values.description || "");
    
    formData.append("systemPrompt", values.systemPrompt || "");
    formData.append("model", values.model || "");
    formData.append("provider", values.provider || "");
    formData.append("temperature", values.temperature.toString());
    
    formData.append("embeddingModel", values.embeddingModel || "");
    formData.append("retrievalCount", values.retrievalCount.toString());
    formData.append("isActive", values.isActive.toString());

    const validUrls = values.accessUrls?.filter(url => url.trim() !== "") || [];
    formData.append("accessUrls", JSON.stringify(validUrls));

    newFiles.forEach((file) => {
      formData.append("documents", file);
    });

    updateChatbot(
      { chatbotId: chatbotId!, formData },
      {
        onSuccess: () => {
          setNewFiles([]); 
        }
      }
    );
  };

  const embedCode = `<script src="http://localhost:3001/api/embed/${chatbotId}" defer></script>`;

  return (
    <div className="flex-1 overflow-y-auto">
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4 pb-8">
        
        {/* Top Sticky Nav */}
        <div className="sticky top-0 z-50 flex h-16 items-center border-b border-black/10 bg-white/80 px-6 backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/80">
          <h2 className="text-lg font-semibold text-black dark:text-white">
            {chatbotData.name}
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

            <Dialog open={isEmbedOpen} onOpenChange={setIsEmbedOpen}>
              <DialogTrigger asChild>
                <Button type="button" variant="outline" className="border-black/20 dark:border-white/20 dark:bg-zinc-900 dark:hover:bg-zinc-800">
                  Embed
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md border-black/10 bg-white dark:border-white/10 dark:bg-zinc-900">
                <DialogHeader>
                  <DialogTitle className="text-black dark:text-white">Embed this chatbot</DialogTitle>
                </DialogHeader>
                <div className="mt-4">
                  <div className="relative rounded-md bg-black/5 p-3 text-sm break-all text-black dark:bg-black/50 dark:text-white">
                    <code>{embedCode}</code>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(embedCode);
                        toast.success("Copied to clipboard!");
                      }}
                      className="absolute top-2 right-2 text-black/50 hover:text-black dark:text-white/50 dark:hover:text-white"
                    >
                      <Copy size={16} />
                    </button>
                  </div>
                  <p className="mt-3 text-xs text-black/60 dark:text-white/60">
                    Paste this script before the closing <code>&lt;/body&gt;</code> tag on your site.
                  </p>
                </div>
              </DialogContent>
            </Dialog>

            <Button
              type="submit"
              disabled={isUpdating}
              className="border border-black/20 bg-black text-white hover:bg-black/80 dark:border-white/20 dark:bg-white dark:text-black dark:hover:bg-white/80"
            >
              {isUpdating ? "Updating..." : "Update"}
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-10 px-6 py-4">
          
          <div className="flex flex-col gap-4">
            <div>
              <h3 className="text-xl font-semibold text-black dark:text-white">Basic Details</h3>
              <p className="text-sm font-normal text-black/60 dark:text-white/60">
                Name and describe your chatbot.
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
                <FieldError>{form.formState.errors.name.message as string}</FieldError>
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
                <FieldError>{form.formState.errors.description.message as string}</FieldError>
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
                    <FieldError>{form.formState.errors.accessUrls.message as string}</FieldError>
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
                <FieldError>{form.formState.errors.systemPrompt.message as string}</FieldError>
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
                {form.formState.errors.model && (
                  <FieldError>{form.formState.errors.model.message as string}</FieldError>
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="provider" className="text-black dark:text-white">LLM Provider</FieldLabel>
                <Input
                  id="provider"
                  className="border-black/20 bg-transparent text-black dark:border-white/20 dark:text-white"
                  {...form.register("provider")}
                />
                {form.formState.errors.provider && (
                  <FieldError>{form.formState.errors.provider.message as string}</FieldError>
                )}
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
                {form.formState.errors.temperature && (
                  <FieldError>{form.formState.errors.temperature.message as string}</FieldError>
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="retrievalCount" className="text-black dark:text-white">Retrieval Count</FieldLabel>
                <Input
                  id="retrievalCount"
                  className="border-black/20 bg-transparent text-black dark:border-white/20 dark:text-white"
                  type="number"
                  {...form.register("retrievalCount", { valueAsNumber: true })}
                />
                {form.formState.errors.retrievalCount && (
                  <FieldError>{form.formState.errors.retrievalCount.message as string}</FieldError>
                )}
              </Field>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
              <Controller
                control={form.control}
                name="embeddingModel"
                render={({ field }) => (
                  <Field>
                    <FieldLabel className="text-black dark:text-white">Embedding Model</FieldLabel>
                    <Select disabled={true} value={field.value} onValueChange={field.onChange}>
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
                Upload PDFs to append to your chatbot's knowledge base.
              </p>
              <hr className="mt-4 border-black/10 dark:border-white/10" />
            </div>

            <div>
              <label className="mt-3 flex h-24 w-full cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-black/20 bg-black/5 text-black/60 transition-colors hover:border-black/40 hover:bg-black/10 dark:border-white/30 dark:bg-white/5 dark:text-white/60 dark:hover:border-white/50 dark:hover:bg-white/10">
                <span className="mb-1 text-3xl font-bold">+</span>
                <span className="text-sm">Add New PDFs</span>
                <input
                  type="file"
                  accept="application/pdf"
                  multiple
                  className="hidden"
                  onChange={(e) =>
                    setNewFiles((prev) => [
                      ...prev,
                      ...Array.from(e.target.files || []),
                    ])
                  }
                />
              </label>
            </div>

            {newFiles.length > 0 && (
              <div className="mt-2">
                <h4 className="mb-2 text-sm font-medium text-black/80 dark:text-white/80">
                  Ready to Upload (Click Update to save)
                </h4>
                <ul className="flex flex-col gap-2">
                  {newFiles.map((file, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between rounded-md border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-black dark:text-white"
                    >
                      <span className="truncate font-medium">{file.name}</span>
                      <div className="flex items-center gap-4">
                        <span className="text-xs opacity-60">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </span>
                        <button
                          type="button"
                          onClick={() => setNewFiles((prev) => prev.filter((_, idx) => idx !== i))}
                          className="font-medium text-red-600 hover:text-red-500 dark:text-red-400 dark:hover:text-red-300"
                        >
                          Cancel
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {existingFiles.length > 0 && (
              <div className="mt-2">
                <h4 className="mb-2 text-sm font-medium text-black/80 dark:text-white/80">
                  Already Uploaded
                </h4>
                <ul className="flex flex-col gap-2">
                  {existingFiles.map((file, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between rounded-md border border-black/10 bg-black/5 px-4 py-3 text-sm text-black dark:border-white/10 dark:bg-white/5 dark:text-white"
                    >
                      <span className="truncate font-medium">{file.name}</span>
                      <span className="text-xs opacity-60">
                        {/* Note: Backend doesn't currently support deleting individual files, so no Remove button here */}
                        Uploaded
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
          </div>
        </div>
      </form>
    </div>
  );
};

export default SingleChatbot;