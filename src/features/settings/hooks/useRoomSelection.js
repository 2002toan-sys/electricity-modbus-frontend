import { useCallback, useState } from 'react';

const useRoomSelection = (rooms) => {
  const [selectedRooms, setSelectedRooms] = useState([]);

  const activeRooms = rooms.filter((room) => Number(room.is_active));
  const selectedActiveRoomCount = activeRooms.filter((room) => (
    selectedRooms.includes(room.room_number)
  )).length;
  const allActiveRoomsSelected = activeRooms.length > 0 &&
    activeRooms.every((room) => selectedRooms.includes(room.room_number));

  const toggleRoomSelection = useCallback((roomNumber) => {
    setSelectedRooms((current) => (
      current.includes(roomNumber)
        ? current.filter((selected) => selected !== roomNumber)
        : [...current, roomNumber]
    ));
  }, []);

  const toggleAllActiveRooms = useCallback((checked) => {
    setSelectedRooms((current) => {
      const activeRoomNumbers = rooms
        .filter((room) => Number(room.is_active))
        .map((room) => room.room_number);
      if (checked) {
        return [...new Set([...current, ...activeRoomNumbers])];
      }
      return current.filter((roomNumber) => !activeRoomNumbers.includes(roomNumber));
    });
  }, [rooms]);

  return {
    selectedRooms,
    setSelectedRooms,
    activeRooms,
    selectedActiveRoomCount,
    allActiveRoomsSelected,
    toggleRoomSelection,
    toggleAllActiveRooms,
  };
};

export default useRoomSelection;
