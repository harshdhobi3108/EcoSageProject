
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Calendar as BigCalendar } from "react-big-calendar";
import { localizer } from "@/utils/calendar-localizer";
import "react-big-calendar/lib/css/react-big-calendar.css";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Globe2,
  Leaf,
  Recycle,
  TreePine,
  Waves,
  X,
} from "lucide-react";

type EventCategory =
  | "Environment"
  | "Climate"
  | "Water"
  | "Wildlife"
  | "Sustainability";

interface EcoEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  description: string;
  importance: string;
  category: EventCategory;
  actions: string[];
}

interface EcoCalendarProps {
  onClose: () => void;
  events?: EcoEvent[];
}

type CalendarView = "month" | "week" | "agenda";

const categoryStyles: Record<
  EventCategory,
  { background: string; color: string; border: string }
> = {
  Environment: {
    background: "#EAF1E7",
    color: "#426044",
    border: "#C8D8C2",
  },
  Climate: {
    background: "#F0EBE2",
    color: "#866A3D",
    border: "#E4D6BC",
  },
  Water: {
    background: "#E8F0F4",
    color: "#426D82",
    border: "#C7DCE6",
  },
  Wildlife: {
    background: "#F1EDE6",
    color: "#80684B",
    border: "#E4D9C9",
  },
  Sustainability: {
    background: "#EDECF3",
    color: "#69618A",
    border: "#D9D5E8",
  },
};

const createDate = (year: number, month: number, day: number) =>
  new Date(year, month - 1, day, 12, 0, 0);

function createAnnualEvents(year: number): EcoEvent[] {
  const events: EcoEvent[] = [
    {
      id: `wetlands-${year}`,
      title: "World Wetlands Day",
      start: createDate(year, 2, 2),
      end: createDate(year, 2, 2),
      allDay: true,
      category: "Environment",
      importance: "Protecting wetlands and freshwater ecosystems.",
      description:
        "World Wetlands Day raises awareness about the importance of wetlands for biodiversity, clean water, climate resilience and human communities.",
      actions: [
        "Learn about nearby wetlands and their biodiversity.",
        "Avoid dumping waste into lakes and water bodies.",
        "Support local wetland conservation initiatives.",
      ],
    },
    {
      id: `wildlife-${year}`,
      title: "World Wildlife Day",
      start: createDate(year, 3, 3),
      end: createDate(year, 3, 3),
      allDay: true,
      category: "Wildlife",
      importance: "Celebrating and protecting wild animals and plants.",
      description:
        "World Wildlife Day highlights the importance of wild species and the need to protect biodiversity and natural habitats.",
      actions: [
        "Learn about endangered species in your region.",
        "Never purchase products made from protected wildlife.",
        "Support responsible wildlife conservation.",
      ],
    },
    {
      id: `forests-${year}`,
      title: "International Day of Forests",
      start: createDate(year, 3, 21),
      end: createDate(year, 3, 21),
      allDay: true,
      category: "Environment",
      importance: "Recognising the value of forests and trees.",
      description:
        "Forests support biodiversity, regulate the climate, protect soil and provide livelihoods for communities around the world.",
      actions: [
        "Plant native trees where appropriate.",
        "Reduce unnecessary paper consumption.",
        "Support responsible forest management.",
      ],
    },
    {
      id: `water-${year}`,
      title: "World Water Day",
      start: createDate(year, 3, 22),
      end: createDate(year, 3, 22),
      allDay: true,
      category: "Water",
      importance: "Promoting freshwater conservation and access to water.",
      description:
        "World Water Day focuses on freshwater issues and encourages action to protect water resources and improve access to safe water.",
      actions: [
        "Fix leaking taps and pipes.",
        "Reduce unnecessary water usage.",
        "Avoid pouring chemicals into drains.",
      ],
    },
    {
      id: `earth-${year}`,
      title: "Earth Day",
      start: createDate(year, 4, 22),
      end: createDate(year, 4, 22),
      allDay: true,
      category: "Environment",
      importance: "A global reminder to protect our planet.",
      description:
        "Earth Day brings people together to address environmental challenges, promote conservation and encourage practical action for a healthier planet.",
      actions: [
        "Avoid single-use plastic where possible.",
        "Choose reusable shopping bags and bottles.",
        "Take part in a local cleanup activity.",
      ],
    },
    {
      id: `recycling-${year}`,
      title: "World Recycling Day",
      start: createDate(year, 5, 17),
      end: createDate(year, 5, 17),
      allDay: true,
      category: "Sustainability",
      importance: "Encouraging responsible waste management.",
      description:
        "World Recycling Day promotes awareness of recycling and the importance of treating recyclable materials as valuable resources.",
      actions: [
        "Separate recyclable waste at home.",
        "Reuse items before replacing them.",
        "Check local recycling collection guidelines.",
      ],
    },
    {
      id: `biodiversity-${year}`,
      title: "International Day for Biological Diversity",
      start: createDate(year, 5, 22),
      end: createDate(year, 5, 22),
      allDay: true,
      category: "Wildlife",
      importance: "Protecting the diversity of life on Earth.",
      description:
        "This international observance highlights biodiversity and the importance of protecting ecosystems, species and genetic diversity.",
      actions: [
        "Grow native plants that support pollinators.",
        "Avoid pesticides where possible.",
        "Explore and respect local biodiversity.",
      ],
    },
    {
      id: `environment-${year}`,
      title: "World Environment Day",
      start: createDate(year, 6, 5),
      end: createDate(year, 6, 5),
      allDay: true,
      category: "Environment",
      importance: "The global platform for environmental awareness.",
      description:
        "Led by the United Nations Environment Programme, World Environment Day encourages worldwide awareness and action to protect the environment.",
      actions: [
        "Participate in an environmental awareness activity.",
        "Reduce household waste.",
        "Make one sustainable lifestyle change.",
      ],
    },
    {
      id: `oceans-${year}`,
      title: "World Oceans Day",
      start: createDate(year, 6, 8),
      end: createDate(year, 6, 8),
      allDay: true,
      category: "Water",
      importance: "Celebrating and protecting our oceans.",
      description:
        "World Oceans Day highlights the role oceans play in supporting life and the need to address pollution, habitat loss and other marine threats.",
      actions: [
        "Reduce single-use plastic consumption.",
        "Dispose of waste responsibly.",
        "Learn about marine conservation.",
      ],
    },
    {
      id: `plastic-${year}`,
      title: "International Plastic Bag Free Day",
      start: createDate(year, 7, 3),
      end: createDate(year, 7, 3),
      allDay: true,
      category: "Sustainability",
      importance: "Encouraging alternatives to disposable plastic bags.",
      description:
        "This awareness day encourages people to reduce dependence on disposable plastic bags and choose reusable alternatives.",
      actions: [
        "Carry a reusable shopping bag.",
        "Reuse existing bags whenever possible.",
        "Encourage plastic-free shopping habits.",
      ],
    },
    {
      id: `ozone-${year}`,
      title: "World Ozone Day",
      start: createDate(year, 9, 16),
      end: createDate(year, 9, 16),
      allDay: true,
      category: "Climate",
      importance: "Recognising the importance of protecting the ozone layer.",
      description:
        "The International Day for the Preservation of the Ozone Layer celebrates global efforts to protect the ozone layer and highlights the importance of continued action.",
      actions: [
        "Choose products that comply with environmental regulations.",
        "Dispose of cooling equipment responsibly.",
        "Learn about ozone protection.",
      ],
    },
    {
      id: `habitat-${year}`,
      title: "World Habitat Day",
      start: createDate(year, 10, 5),
      end: createDate(year, 10, 5),
      allDay: true,
      category: "Sustainability",
      importance: "Promoting sustainable cities and human settlements.",
      description:
        "World Habitat Day draws attention to the future of cities, housing and sustainable human settlements.",
      actions: [
        "Support greener neighbourhoods.",
        "Use public transport when practical.",
        "Encourage green spaces in urban areas.",
      ],
    },
    {
      id: `food-${year}`,
      title: "World Food Day",
      start: createDate(year, 10, 16),
      end: createDate(year, 10, 16),
      allDay: true,
      category: "Sustainability",
      importance: "Building awareness about food security and sustainable food systems.",
      description:
        "World Food Day highlights global food security and the importance of building sustainable, resilient food systems.",
      actions: [
        "Plan meals to reduce food waste.",
        "Store food properly.",
        "Support local and responsible food producers.",
      ],
    },
    {
      id: `soil-${year}`,
      title: "World Soil Day",
      start: createDate(year, 12, 5),
      end: createDate(year, 12, 5),
      allDay: true,
      category: "Environment",
      importance: "Promoting healthy soils and sustainable land management.",
      description:
        "World Soil Day raises awareness about the importance of healthy soil for ecosystems, agriculture, biodiversity and climate resilience.",
      actions: [
        "Learn about soil health and composting.",
        "Avoid unnecessary chemical use in gardens.",
        "Support sustainable farming practices.",
      ],
    },
    {
      id: `mountains-${year}`,
      title: "International Mountain Day",
      start: createDate(year, 12, 11),
      end: createDate(year, 12, 11),
      allDay: true,
      category: "Environment",
      importance: "Recognising the importance of mountain ecosystems.",
      description:
        "International Mountain Day highlights mountain environments, biodiversity and the communities whose livelihoods depend on them.",
      actions: [
        "Follow responsible travel practices.",
        "Avoid leaving waste in natural areas.",
        "Support mountain ecosystem conservation.",
      ],
    },
  ];

  return events;
}

function CalendarEvent({
  event,
}: {
  event: EcoEvent;
}) {
  const style = categoryStyles[event.category];

  return (
    <div
      className="flex h-full items-center gap-1.5 overflow-hidden rounded-md px-2 py-1 text-[10px] font-semibold"
      style={{
        backgroundColor: style.background,
        color: style.color,
        borderLeft: `3px solid ${style.border}`,
      }}
    >
      <span className="truncate">{event.title}</span>
    </div>
  );
}

export default function EcoCalendar({
  onClose,
  events: customEvents = [],
}: EcoCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<CalendarView>("month");
  const [selectedEvent, setSelectedEvent] = useState<EcoEvent | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const year = currentDate.getFullYear();

  const events = useMemo(() => {
    const annualEvents = [
      ...createAnnualEvents(year - 1),
      ...createAnnualEvents(year),
      ...createAnnualEvents(year + 1),
    ];

    return customEvents.length
      ? [...annualEvents, ...customEvents]
      : annualEvents;
  }, [year, customEvents]);

  const upcomingEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return events
      .filter((event) => {
        const eventDate = new Date(event.start);
        eventDate.setHours(0, 0, 0, 0);
        return eventDate >= today;
      })
      .sort((a, b) => a.start.getTime() - b.start.getTime())
      .slice(0, 5);
  }, [events]);

  const selectedDateEvents = useMemo(() => {
    if (!selectedDate) return [];

    return events.filter(
      (event) =>
        event.start.getFullYear() === selectedDate.getFullYear() &&
        event.start.getMonth() === selectedDate.getMonth() &&
        event.start.getDate() === selectedDate.getDate()
    );
  }, [events, selectedDate]);

  const navigate = useCallback(
    (direction: "previous" | "next") => {
      setCurrentDate((previous) => {
        const next = new Date(previous);

        if (view === "month") {
          next.setMonth(
            next.getMonth() + (direction === "next" ? 1 : -1)
          );
        } else if (view === "week") {
          next.setDate(
            next.getDate() + (direction === "next" ? 7 : -7)
          );
        } else {
          next.setMonth(
            next.getMonth() + (direction === "next" ? 1 : -1)
          );
        }

        return next;
      });
    },
    [view]
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (selectedEvent) {
          setSelectedEvent(null);
        } else {
          onClose();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose, selectedEvent]);

  const formatDate = (date: Date) =>
    date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const isToday = (date: Date) => {
    const today = new Date();

    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#142319]/65 p-2 backdrop-blur-md sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="eco-calendar-title"
        className="relative flex max-h-[94vh] w-full max-w-[1180px] flex-col overflow-hidden rounded-[24px] border border-[#e6e9e0] bg-[#f8f8f4] shadow-[0_30px_100px_rgba(0,0,0,0.25)] sm:rounded-[30px]"
      >
        {/* Header */}
        <header className="relative shrink-0 overflow-hidden bg-[#243b2c] px-5 py-6 text-white sm:px-8 sm:py-7">
          <div className="pointer-events-none absolute -right-12 -top-32 h-64 w-64 rounded-full border border-white/[0.08]" />
          <div className="pointer-events-none absolute -right-2 -top-24 h-48 w-48 rounded-full border border-white/[0.08]" />

          <div className="relative flex items-start justify-between gap-4">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <Leaf size={15} className="text-[#c5d7b9]" />
                <span className="text-[9px] font-semibold uppercase tracking-[0.25em] text-[#c1d0ba]">
                  EcoSage · Live consciously
                </span>
              </div>

              <h2
                id="eco-calendar-title"
                className="text-2xl font-semibold tracking-[-0.045em] sm:text-3xl"
              >
                Sustainability Calendar
              </h2>

              <p className="mt-2 max-w-lg text-xs leading-5 text-white/60 sm:text-sm">
                Discover important environmental days and make room for
                meaningful action.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close calendar"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.08] text-white/80 transition hover:bg-white/15 hover:text-white"
            >
              <X size={19} />
            </button>
          </div>

          <div className="relative mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-2">
              <Globe2 size={14} className="text-[#c1d0ba]" />
              <span className="text-[10px] font-medium text-white/80">
                Global environmental observances
              </span>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-2">
              <CalendarDays size={14} className="text-[#c1d0ba]" />
              <span className="text-[10px] font-medium text-white/80">
                {year} Calendar
              </span>
            </div>
          </div>
        </header>

        {/* Main content */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="grid min-h-full grid-cols-1 lg:grid-cols-[minmax(0,1fr)_290px]">
            {/* Calendar */}
            <section className="min-w-0 p-4 sm:p-7">
              {/* Calendar toolbar */}
              <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#899584]">
                    Your environmental planner
                  </p>

                  <h3 className="mt-1 text-xl font-semibold tracking-tight text-[#294331]">
                    {currentDate.toLocaleDateString("en-IN", {
                      month: "long",
                      year: "numeric",
                    })}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentDate(new Date())}
                    className="h-9 rounded-lg border border-[#dfe5db] bg-white px-3 text-[10px] font-semibold text-[#52664e] transition hover:bg-[#edf2eb]"
                  >
                    Today
                  </button>

                  <div className="flex items-center overflow-hidden rounded-lg border border-[#dfe5db] bg-white">
                    <button
                      type="button"
                      onClick={() => navigate("previous")}
                      aria-label="Previous period"
                      className="flex h-9 w-9 items-center justify-center text-[#52664e] transition hover:bg-[#edf2eb]"
                    >
                      <ArrowLeft size={15} />
                    </button>

                    <div className="h-5 w-px bg-[#e9ece5]" />

                    <button
                      type="button"
                      onClick={() => navigate("next")}
                      aria-label="Next period"
                      className="flex h-9 w-9 items-center justify-center text-[#52664e] transition hover:bg-[#edf2eb]"
                    >
                      <ArrowRight size={15} />
                    </button>
                  </div>

                  <div className="flex h-9 items-center gap-1 rounded-lg border border-[#dfe5db] bg-white p-1">
                    {(["month", "week", "agenda"] as CalendarView[]).map(
                      (item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setView(item)}
                          className={`h-7 rounded-md px-2.5 text-[9px] font-semibold capitalize transition ${
                            view === item
                              ? "bg-[#294633] text-white"
                              : "text-[#788675] hover:bg-[#f0f3ed]"
                          }`}
                        >
                          {item}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>

              {/* Legend */}
              <div className="mb-4 flex flex-wrap gap-x-4 gap-y-2">
                {(
                  Object.entries(categoryStyles) as [
                    EventCategory,
                    (typeof categoryStyles)[EventCategory],
                  ][]
                ).map(([category, style]) => (
                  <div
                    key={category}
                    className="flex items-center gap-1.5"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: style.color }}
                    />
                    <span className="text-[9px] font-medium text-[#899284]">
                      {category}
                    </span>
                  </div>
                ))}
              </div>

              {/* Calendar surface */}
              <div className="eco-calendar min-h-[430px] rounded-2xl border border-[#e6e9e1] bg-white p-2 sm:p-4">
                <BigCalendar<EcoEvent>
                  localizer={localizer}
                  events={events}
                  startAccessor="start"
                  endAccessor="end"
                  titleAccessor="title"
                  date={currentDate}
                  view={view}
                  onNavigate={(date) => setCurrentDate(date)}
                  onView={(nextView) =>
                    setView(nextView as CalendarView)
                  }
                  views={["month", "week", "agenda"]}
                  toolbar={false}
                  popup
                  selectable
                  onSelectSlot={({ start }) => {
                    setSelectedDate(new Date(start));
                    setSelectedEvent(null);
                  }}
                  onSelectEvent={(event) => {
                    setSelectedEvent(event);
                    setSelectedDate(null);
                  }}
                  components={{
                    event: CalendarEvent,
                  }}
                  eventPropGetter={(event) => {
                    const style = categoryStyles[event.category];

                    return {
                      style: {
                        backgroundColor: style.background,
                        color: style.color,
                        border: "none",
                        borderRadius: "5px",
                        padding: "1px 2px",
                        minHeight: "21px",
                      },
                    };
                  }}
                  dayPropGetter={(date) => ({
                    className: isToday(date) ? "eco-today-cell" : "",
                  })}
                  messages={{
                    noEventsInRange: "No environmental events in this period.",
                    showMore: (total) => `+${total} more`,
                  }}
                  style={{ height: 470 }}
                />
              </div>

              <p className="mt-3 text-[10px] leading-5 text-[#92998d]">
                Select an event to explore it. Select a date to view its
                scheduled environmental activities.
              </p>
            </section>

            {/* Right sidebar */}
            <aside className="border-t border-[#e7e9e2] bg-[#f2f3ed] p-5 sm:p-7 lg:border-l lg:border-t-0">
              {/* Selected event */}
              {selectedEvent ? (
                <div className="mb-7 rounded-2xl border border-[#dce5d8] bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <span
                      className="rounded-full px-2.5 py-1 text-[9px] font-semibold"
                      style={{
                        backgroundColor:
                          categoryStyles[selectedEvent.category].background,
                        color:
                          categoryStyles[selectedEvent.category].color,
                      }}
                    >
                      {selectedEvent.category}
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedEvent(null)}
                      aria-label="Close event details"
                      className="text-[#92998d] hover:text-[#294633]"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <h4 className="text-lg font-semibold leading-snug text-[#294331]">
                    {selectedEvent.title}
                  </h4>

                  <div className="mt-3 flex items-center gap-2 text-[10px] text-[#879181]">
                    <CalendarDays size={13} />
                    {formatDate(selectedEvent.start)}
                  </div>

                  <p className="mt-4 text-xs font-semibold leading-5 text-[#52664e]">
                    {selectedEvent.importance}
                  </p>

                  <p className="mt-3 text-xs leading-6 text-[#858e80]">
                    {selectedEvent.description}
                  </p>

                  <div className="mt-5 border-t border-[#edf0e9] pt-4">
                    <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#778675]">
                      Small actions that matter
                    </p>

                    <div className="space-y-3">
                      {selectedEvent.actions.map((action, index) => (
                        <div
                          key={index}
                          className="flex items-start gap-2.5"
                        >
                          <CheckCircle2
                            size={15}
                            className="mt-0.5 shrink-0 text-[#718b68]"
                          />
                          <p className="text-[11px] leading-5 text-[#697767]">
                            {action}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : selectedDate ? (
                <div className="mb-7 rounded-2xl border border-[#dce5d8] bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.17em] text-[#82907d]">
                      Selected date
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelectedDate(null)}
                      className="text-[#92998d] hover:text-[#294633]"
                    >
                      <X size={15} />
                    </button>
                  </div>

                  <h4 className="mt-2 text-base font-semibold text-[#294331]">
                    {formatDate(selectedDate)}
                  </h4>

                  {selectedDateEvents.length ? (
                    <div className="mt-4 space-y-3">
                      {selectedDateEvents.map((event) => (
                        <button
                          key={event.id}
                          type="button"
                          onClick={() => {
                            setSelectedEvent(event);
                            setSelectedDate(null);
                          }}
                          className="block w-full rounded-xl border border-[#e9ede5] p-3 text-left transition hover:border-[#b9cbb2] hover:bg-[#f8faf6]"
                        >
                          <p className="text-xs font-semibold text-[#405841]">
                            {event.title}
                          </p>
                          <p className="mt-1 text-[10px] text-[#92998d]">
                            {event.category}
                          </p>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-xs leading-6 text-[#899284]">
                      No environmental events are scheduled for this date.
                    </p>
                  )}
                </div>
              ) : (
                <div className="mb-7 rounded-2xl bg-[#294633] p-5 text-white">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#c6d7bb]">
                    <Leaf size={19} />
                  </div>
                  <h4 className="mt-4 text-base font-semibold">
                    Every day is an opportunity.
                  </h4>
                  <p className="mt-2 text-xs leading-6 text-white/65">
                    Small, consistent choices can help build a more
                    sustainable future.
                  </p>
                </div>
              )}

              {/* Upcoming events */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.19em] text-[#899584]">
                      Mark your calendar
                    </p>
                    <h4 className="mt-1 text-base font-semibold text-[#294331]">
                      Upcoming events
                    </h4>
                  </div>

                  <CalendarDays size={18} className="text-[#82927b]" />
                </div>

                <div className="space-y-3">
                  {upcomingEvents.length > 0 ? (
                    upcomingEvents.map((event) => {
                      const style = categoryStyles[event.category];

                      return (
                        <button
                          type="button"
                          key={event.id}
                          onClick={() => {
                            setCurrentDate(event.start);
                            setSelectedEvent(event);
                            setSelectedDate(null);
                          }}
                          className="group flex w-full items-start gap-3 rounded-xl border border-[#e4e8df] bg-white p-3.5 text-left transition hover:-translate-y-0.5 hover:border-[#bdcbb9] hover:shadow-sm"
                        >
                          <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-[#f0f3ed]">
                            <span className="text-[8px] font-semibold uppercase text-[#82907d]">
                              {event.start.toLocaleDateString("en-IN", {
                                month: "short",
                              })}
                            </span>
                            <span className="text-base font-semibold leading-5 text-[#35513a]">
                              {event.start.getDate()}
                            </span>
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-semibold leading-5 text-[#405441] transition group-hover:text-[#66845e]">
                              {event.title}
                            </p>
                            <div className="mt-1 flex items-center gap-1.5">
                              <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: style.color }}
                              />
                              <span className="text-[9px] text-[#92998d]">
                                {event.category}
                              </span>
                            </div>
                          </div>

                          <ArrowRight
                            size={14}
                            className="mt-1 shrink-0 text-[#a0a99b] transition group-hover:translate-x-0.5 group-hover:text-[#526d4e]"
                          />
                        </button>
                      );
                    })
                  ) : (
                    <p className="rounded-xl border border-[#e4e8df] bg-white p-4 text-xs text-[#92998d]">
                      No upcoming events.
                    </p>
                  )}
                </div>
              </div>

              {/* Calendar note */}
              <div className="mt-7 border-t border-[#dfe4da] pt-5">
                <div className="flex items-start gap-2.5">
                  <Globe2
                    size={15}
                    className="mt-0.5 shrink-0 text-[#82927b]"
                  />
                  <p className="text-[10px] leading-5 text-[#92998d]">
                    Dates are based on recurring annual environmental
                    observances. Some observances may have additional
                    themes or activities announced each year.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>

        {/* Footer */}
        <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-[#e7e9e2] bg-white px-5 py-3.5 sm:px-7">
          <div className="flex items-center gap-2">
            <TreePine size={15} className="text-[#71866d]" />
            <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#849080]">
              Live thoughtfully. Leave a lighter footprint.
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#294633] px-4 py-2.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#3a5942]"
          >
            Close calendar
          </button>
        </footer>
      </div>

      {/* Calendar styling */}
      <style jsx global>{`
        .eco-calendar .rbc-calendar {
          font-family: inherit;
          color: #405441;
        }

        .eco-calendar .rbc-header {
          border: none;
          border-bottom: 1px solid #edf0e9;
          padding: 12px 2px;
          color: #82907d;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 0.09em;
          text-transform: uppercase;
        }

        .eco-calendar .rbc-month-view,
        .eco-calendar .rbc-time-view,
        .eco-calendar .rbc-agenda-view {
          border: none;
        }

        .eco-calendar .rbc-month-row {
          border-top: 1px solid #edf0e9;
          min-height: 78px;
        }

        .eco-calendar .rbc-day-bg {
          border-left: 1px solid #edf0e9;
          transition: background 0.2s ease;
        }

        .eco-calendar .rbc-day-bg:first-child {
          border-left: none;
        }

        .eco-calendar .rbc-off-range-bg {
          background: #fafbf9;
        }

        .eco-calendar .rbc-date-cell {
          padding: 7px 7px 3px;
          color: #879282;
          font-size: 10px;
        }

        .eco-calendar .rbc-date-cell.rbc-now {
          color: #294633;
          font-weight: 800;
        }

        .eco-calendar .rbc-today,
        .eco-calendar .eco-today-cell {
          background: #f0f4ed;
        }

        .eco-calendar .rbc-now .rbc-button-link {
          display: inline-flex;
          height: 23px;
          min-width: 23px;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #294633;
          color: white;
        }

        .eco-calendar .rbc-event {
          padding: 1px;
          border: none;
          outline: none;
        }

        .eco-calendar .rbc-event:focus {
          outline: 2px solid #8ba183;
          outline-offset: 1px;
        }

        .eco-calendar .rbc-show-more {
          color: #55724e;
          font-size: 9px;
          font-weight: 700;
        }

        .eco-calendar .rbc-slot-selection {
          background: rgba(83, 117, 75, 0.12);
        }

        .eco-calendar .rbc-time-header,
        .eco-calendar .rbc-time-content,
        .eco-calendar .rbc-timeslot-group {
          border-color: #edf0e9;
        }

        .eco-calendar .rbc-time-gutter,
        .eco-calendar .rbc-label {
          color: #92998d;
          font-size: 9px;
        }

        .eco-calendar .rbc-agenda-view table {
          border: 0;
          border-collapse: collapse;
        }

        .eco-calendar .rbc-agenda-view table thead > tr > th {
          border-bottom: 1px solid #edf0e9;
          padding: 12px;
          color: #82907d;
          font-size: 9px;
          text-align: left;
          text-transform: uppercase;
        }

        .eco-calendar .rbc-agenda-view table tbody > tr > td {
          border-bottom: 1px solid #edf0e9;
          padding: 12px;
          color: #52664e;
          font-size: 11px;
        }

        .eco-calendar .rbc-agenda-date-cell,
        .eco-calendar .rbc-agenda-time-cell {
          white-space: nowrap;
        }

        .eco-calendar .rbc-agenda-empty {
          padding: 30px;
          color: #92998d;
          font-size: 12px;
        }

        @media (max-width: 640px) {
          .eco-calendar {
            padding: 4px;
          }

          .eco-calendar .rbc-month-row {
            min-height: 65px;
          }

          .eco-calendar .rbc-header {
            padding: 9px 0;
            font-size: 8px;
          }

          .eco-calendar .rbc-date-cell {
            padding: 5px 3px;
            font-size: 9px;
          }

          .eco-calendar .rbc-event {
            font-size: 8px;
          }

          .eco-calendar .rbc-show-more {
            font-size: 8px;
          }
        }
      `}</style>
    </div>
  );
}
