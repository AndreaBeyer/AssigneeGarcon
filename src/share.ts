/** Share only the original permalink of the visible comic. */
export async function shareComicLink(
  comic: {link:string}|null,
  share: (content:{message:string})=>Promise<unknown>,
): Promise<void> {
  if(comic)await share({message:comic.link});
}
