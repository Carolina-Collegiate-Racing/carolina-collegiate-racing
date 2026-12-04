import { defineQuery } from "next-sanity";

const image = `{
  alt, crop, hotspot,
  asset->{_id, url, metadata{dimensions{width,height}}}
}`;

export const eventsQuery = defineQuery(`*[_type == "event"] | order(startDate asc, startTime asc, _id asc){
  "id": _id, title, category, startDate, endDate, allDay, startTime, endTime,
  timeZone, venue{name,kind,address,room}, summary, description, status,
  registration, seriesId, image${image}, actions[]{label,href}
}`);

export const albumsQuery = defineQuery(`*[_type == "galleryAlbum"] | order(order asc, _id asc){
  "id": _id, title, description,
  "photos": coalesce(photos[defined(asset->_id)]{
    "id": _key, caption, "placeholder": coalesce(placeholder, false),
    credit{name,source,license{name,url}},
    "image": ${image}
  }, [])
}`);

export const rosterQuery = defineQuery(`*[_type == "teamRoster" && _id == "teamRoster"][0]{
  photo${image}, "groups": coalesce(groups[]{
    "id": "group-" + _key, name, "members": coalesce(members[]{
      "id": _key, name, position, linkedinUrl, portrait${image}
    }, [])
  }, [])
}`);

export const fundraisingQuery = defineQuery(`*[_type == "fundraisingProgress" && _id == "fundraisingProgress"][0]{percent,goal}`);
