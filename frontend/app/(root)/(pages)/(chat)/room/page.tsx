import FormChat from "@/components/complex/form/chat/base";
import {HydrationBoundary} from "@tanstack/react-query";
import {dehydrate} from "@tanstack/query-core";
import {getProfileIdOrRedirect, serverFetch} from "@/lib/functions/server";
import {API_ROUTES as a_router} from "@/constants";
import {ChatFilter} from "@/models/chat/scheme";
import MessageList from "./list/message/base";
import RoomList from "./list/room/base";
import utils from "@/lib/functions/object";
import {QueryParamsProvider} from "@/lib/hooks/query";
import ChatHeader from "./header/base";
import {GetMessage} from "@/models/chat/message/scheme";
import {GetRoom} from "@/models/chat/room/scheme";

export default async function Chats({searchParams}: {searchParams: Promise<{chat_id?: string, product_id?: string}>}) {
    let {chat_id, product_id} = await searchParams;
    const profileId = await getProfileIdOrRedirect()

    const filters = utils.asQueryModel<ChatFilter>({
      chat_id: chat_id ? (Number(chat_id) || profileId) : profileId,
      product_id: product_id ? (Number(product_id) || null) : null,
      profile_id: profileId
    });

    const clientForMessages = await serverFetch<GetMessage[]>(
      a_router.list.message(filters.chat_id), {product_id: filters.product_id}
    );

    const clientForRooms = await serverFetch<GetRoom[]>(a_router.list.room);

    return (
      <div className="relative flex justify-between flex-1 gap-[50px] mb-[10px] max-s:flex-col max-s:gap-[25px] max-xxs:min-w-[calc(100%+50px)] max-xxs:ml-[-25px]">
        <QueryParamsProvider filters={filters}>
          <HydrationBoundary state={dehydrate(clientForRooms)} >
            <RoomList />
          </HydrationBoundary>
          <div className="border-[1px] border-grey flex-3 rounded-[15px] flex flex-col">
            <ChatHeader />
            <HydrationBoundary state={dehydrate(clientForMessages)}>
              <MessageList />
            </HydrationBoundary>
            <FormChat />
          </div>
        </QueryParamsProvider>
      </div>
    )
}