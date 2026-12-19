import { defineField, defineType } from "sanity";

export const ContentSchema = defineType({
  name: "work",
  title: "My Videos",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Project Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "Cinematic", value: "Cinematic" },
          { title: "Real Estate", value: "Real Estate" },
          { title: "UGC", value: "UGC" },
          { title: "Car Delivery", value: "Car Delivery" },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "isCategoryCover",
      title: "Use as Category Cover Thumbnail",
      description:
        "Turn ON for 1 video per category to set that card's cover on the main page. If none are checked, the latest video with a thumbnail is used.",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "link",
      title: "Video Link",
      type: "url",
    }),
    defineField({
      name: "customVideo",
      title:
        "Direct Video Upload (Use if YT copyright occurs - normally not recommended to maintain speed - keep that in mind pranav)",
      type: "file",
      options: { accept: "video/*" },
    }),
    defineField({
      name: "manualThumb",
      title:
        "Manual Thumbnail (Required for direct uploads / optional cover override)",
      description:
        "Overrides the YouTube/Vimeo thumbnail. Upload a vertical 4:5 image here on your cover video to avoid 16:9 cropping on the main card.",
      type: "image",
    }),
    defineField({
      name: "duration",
      title: "Duration",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "description",
      title: "Short Description",
      type: "text",
      rows: 3,
    }),
  ],
});
