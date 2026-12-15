import React, { useState } from 'react';
import { Power, Loader2 } from 'lucide-react';
import { getStateColor } from '../utils/constants';

const RoomCard = React.memo(({
  room,
  stateName,
  mainStatus,
  subStatus,
  canControlMain = true,
  onToggleMain,
  onToggleSub
}) => {
  // Backend trả room là số phòng thực (201, 302...) — dùng trực tiếp
  const displayName = room.toString();

  const [desiredMainStatus, setDesiredMainStatus] = useState(null);
  const [desiredSubStatus, setDesiredSubStatus] = useState(null);
  const isTogglingMain = desiredMainStatus !== null;
  const isTogglingSub = desiredSubStatus !== null;
  const displayedMainStatus = desiredMainStatus ?? mainStatus;
  const displayedSubStatus = desiredSubStatus ?? subStatus;

  const bgColor = getStateColor(stateName).dashboard;

  const handleToggleMain = async (e) => {
    e.stopPropagation();
    if (isTogglingMain) return;
    const nextState = !displayedMainStatus;
    setDesiredMainStatus(nextState);
    try {
      await onToggleMain(room, nextState);
    } catch (error) {
      console.error(`Unable to update main relay for room ${room}:`, error);
    } finally {
      setDesiredMainStatus(null);
    }
  };

  const handleToggleSub = async (e) => {
    e.stopPropagation();
    if (isTogglingSub) return;
    const nextState = !displayedSubStatus;
    setDesiredSubStatus(nextState);
    try {
      await onToggleSub(room, nextState);
    } catch (error) {
      console.error(`Unable to update sub relay for room ${room}:`, error);
    } finally {
      setDesiredSubStatus(null);
    }
  };

  return (
    <div className={`ops-room-card relative h-40 shadow-lg transition-all duration-300 text-white flex flex-col justify-between ${bgColor}`}>
      {/* Số phòng */}
      <div className="p-2 text-center flex items-center justify-center flex-1">
        <h2 className="text-3xl font-bold">{displayName}</h2>
      </div>

      {/* 2 Button Controls - dưới cùng */}
      <div className="p-2 flex gap-2">
        <button
          onClick={handleToggleMain}
          disabled={isTogglingMain || !canControlMain}
          title={canControlMain ? undefined : 'Chỉ quản trị viên được điều khiển relay chính'}
          aria-label={`Relay chính phòng ${room}: ${displayedMainStatus ? 'đang bật' : 'đang tắt'}`}
          aria-pressed={Boolean(displayedMainStatus)}
          aria-busy={isTogglingMain}
          className={`ops-room-control flex-1 py-3 px-4 font-semibold text-base flex justify-center items-center
            ${displayedMainStatus ? 'bg-white/60 shadow-white/70' : 'bg-white/20 shadow-white/30'}
            ${isTogglingMain ? 'opacity-70 cursor-not-allowed' : !canControlMain ? 'cursor-not-allowed' : 'hover:scale-105 hover:shadow-lg hover:-translate-y-1 active:scale-95'}
            transition-all duration-200
          `}
        >
          {isTogglingMain ? (
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
          ) : (
            <Power className={`w-5 h-5 inline-block mr-2 ${displayedMainStatus ? 'animate-pulse' : ''}`} />
          )}
          A
        </button>

        <button
          onClick={handleToggleSub}
          disabled={isTogglingSub}
          aria-label={`Relay phụ phòng ${room}: ${displayedSubStatus ? 'đang bật' : 'đang tắt'}`}
          aria-pressed={Boolean(displayedSubStatus)}
          aria-busy={isTogglingSub}
          className={`ops-room-control flex-1 py-3 px-4 font-semibold text-base flex justify-center items-center
            ${displayedSubStatus ? 'bg-white/60 shadow-white/70' : 'bg-white/20 shadow-white/30'}
            ${isTogglingSub ? 'opacity-70 cursor-not-allowed' : 'hover:scale-105 hover:shadow-lg hover:-translate-y-1 active:scale-95'}
            transition-all duration-200
          `}
        >
          {isTogglingSub ? (
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
          ) : (
            <Power className={`w-5 h-5 inline-block mr-2 ${displayedSubStatus ? 'animate-pulse' : ''}`} />
          )}
          B
        </button>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom compare: chỉ re-render khi các prop thực sự liên quan thay đổi
  return (
    prevProps.mainStatus === nextProps.mainStatus &&
    prevProps.subStatus === nextProps.subStatus &&
    prevProps.stateName === nextProps.stateName &&
    prevProps.room === nextProps.room &&
    prevProps.canControlMain === nextProps.canControlMain &&
    prevProps.onToggleMain === nextProps.onToggleMain &&
    prevProps.onToggleSub === nextProps.onToggleSub
  );
});

RoomCard.displayName = 'RoomCard';

export default RoomCard;
